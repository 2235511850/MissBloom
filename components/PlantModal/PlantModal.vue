<template>
  <!-- 弹层遮罩 + 内容 -->
  <view v-if="visible" class="modal-mask" @tap="onMaskTap">
    <view class="modal-content" @tap.stop>
      <view class="modal-header">
        <text class="modal-title">种下想念</text>
        <text class="modal-close" @tap="onClose">✕</text>
      </view>

      <view class="modal-body">
        <!-- 花朵选择 -->
        <view class="flower-picker">
          <view class="section-label">选择花朵</view>
          <scroll-view scroll-x class="flower-list">
            <view
              v-for="flower in flowerOptions"
              :key="flower.emoji"
              class="flower-option"
              :class="{ active: form.emoji === flower.emoji }"
              @tap="form.emoji = flower.emoji"
            >
              <text class="flower-emoji">{{ flower.emoji }}</text>
              <text class="flower-label">{{ flower.label }}</text>
            </view>
          </scroll-view>
        </view>

        <!-- 寄语输入 -->
        <view class="form-item">
          <view class="section-label">寄语（可选）</view>
          <input
            v-model="form.name"
            class="input"
            placeholder="给这朵花写一句寄语（可选）"
          />
        </view>

        <!-- 颜色选择 -->
        <view class="form-item">
          <view class="section-label">颜色</view>
          <view class="color-list">
            <view
              v-for="color in colorOptions"
              :key="color"
              class="color-dot"
              :class="{ active: form.color === color }"
              :style="{ background: color }"
              @tap="form.color = color"
            />
          </view>
        </view>

        <!-- 日期时间（显示区） -->
        <view class="form-item">
          <view class="section-label">时间</view>
          <view class="picker-value" @tap="openTimePicker">{{ form.date }}</view>
        </view>
      </view>

      <view class="modal-footer">
        <button class="btn-cancel" @tap="onClose">取消</button>
        <button class="btn-confirm" @tap="onConfirm">种下</button>
      </view>
    </view>
  </view>

  <!--
    自定义时间选择器弹层（picker-view）。
    mp-weixin 上原生 <picker> 在 position:fixed 弹层内无法弹出，所以改用 picker-view 自己实现。
    picker-view 是普通 webview 组件，无层级冲突，必弹。
  -->
  <view v-if="timePickerVisible" class="time-picker-mask" @tap="closeTimePicker">
    <view class="time-picker-panel" @tap.stop>
      <view class="time-picker-header">
        <text class="time-picker-cancel" @tap="closeTimePicker">取消</text>
        <text class="time-picker-title">选择时间</text>
        <text class="time-picker-confirm" @tap="confirmTimePicker">确定</text>
      </view>
      <picker-view
        class="time-picker-view"
        :value="timePickerValue"
        @change="onTimePickerChange"
      >
        <picker-view-column>
          <view class="picker-column-item" v-for="(y, i) in yearRange" :key="'y'+i">{{ y }}年</view>
        </picker-view-column>
        <picker-view-column>
          <view class="picker-column-item" v-for="(m, i) in monthRange" :key="'m'+i">{{ m }}月</view>
        </picker-view-column>
        <picker-view-column>
          <view class="picker-column-item" v-for="(d, i) in dayRange" :key="'d'+i">{{ d }}日</view>
        </picker-view-column>
        <picker-view-column>
          <view class="picker-column-item" v-for="(h, i) in hourRange" :key="'h'+i">{{ pad(h) }}时</view>
        </picker-view-column>
        <picker-view-column>
          <view class="picker-column-item" v-for="(mi, i) in minuteRange" :key="'mi'+i">{{ pad(mi) }}分</view>
        </picker-view-column>
      </picker-view>
    </view>
  </view>
</template>

<script>
import { formatDateTime } from '../../utils/time.js'

export default {
  name: 'PlantModal',
  data() {
    return {
      visible: false,
      form: {
        emoji: '🌸',
        name: '',
        color: '#FFB7C5',
        date: formatDateTime(new Date())
      },
      flowerOptions: [
        { emoji: '🌸', label: '樱花' },
        { emoji: '🌺', label: '扶桑' },
        { emoji: '🌻', label: '向日葵' },
        { emoji: '🌷', label: '郁金香' },
        { emoji: '🌹', label: '玫瑰' },
        { emoji: '💐', label: '花束' },
        { emoji: '🌼', label: '雏菊' },
        { emoji: '🏵️', label: '花饰' },
        { emoji: '🌱', label: '嫩芽' },
        { emoji: '🪷', label: '莲花' },
        { emoji: '🌾', label: '麦穗' },
        { emoji: '🍀', label: '四叶草' }
      ],
      colorOptions: [
        '#FFB7C5', '#FF6B6B', '#FFA500', '#FFD700',
        '#90EE90', '#87CEEB', '#DDA0DD', '#FFFFFF'
      ],
      // ===== 自定义时间选择器状态 =====
      timePickerVisible: false,
      timePickerValue: [0, 0, 0, 0, 0],
      yearRange: [],
      monthRange: Array.from({ length: 12 }, (_, i) => i + 1),
      dayRange: [],
      hourRange: Array.from({ length: 24 }, (_, i) => i),
      minuteRange: Array.from({ length: 60 }, (_, i) => i),
      // 弹层打开时的初始值缓存（用于 confirm）
      timePickerSnapshot: null
    }
  },
  created() {
    // 初始化年份范围：过去5年到未来5年
    const currentYear = new Date().getFullYear()
    this.yearRange = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i)
    // 初始化日范围（默认当月）
    this.dayRange = this.getDaysInMonth(currentYear, new Date().getMonth() + 1)
  },
  computed: {
    selectedYear() {
      return this.yearRange[this.timePickerValue[0]] || new Date().getFullYear()
    },
    selectedMonth() {
      return this.monthRange[this.timePickerValue[1]] || 1
    }
  },
  methods: {
    show() {
      // 重置表单到初始状态，避免残留上一朵花的数据
      this.form = {
        emoji: '🌸',
        name: '',
        color: '#FFB7C5',
        date: formatDateTime(new Date())
      }
      this.visible = true
    },
    hide() {
      this.visible = false
    },
    onClose() {
      this.hide()
    },
    onMaskTap() {
      this.hide()
    },
    onTimePickerChange(e) {
      // picker-view 滚动时实时更新当前选中
      const oldValue = this.timePickerValue.slice()
      this.timePickerValue = e.detail.value
      // 同步更新 snapshot，confirm 时用最新的滚动结果
      this.timePickerSnapshot = e.detail.value.slice()

      // 检测年份或月份是否变化，动态调整天数
      const oldYear = this.yearRange[oldValue[0]] || this.selectedYear
      const oldMonth = this.monthRange[oldValue[1]] || this.selectedMonth
      const newYear = this.yearRange[this.timePickerValue[0]] || this.selectedYear
      const newMonth = this.monthRange[this.timePickerValue[1]] || this.selectedMonth
      if (oldYear !== newYear || oldMonth !== newMonth) {
        const daysInNewMonth = this.getDaysInMonth(newYear, newMonth)
        this.dayRange = daysInNewMonth
        // 如果当前选中的天数超过新月份天数，自动回退到最大天数
        if (this.timePickerValue[2] >= daysInNewMonth.length) {
          this.timePickerValue[2] = daysInNewMonth.length - 1
          this.timePickerSnapshot[2] = daysInNewMonth.length - 1
        }
      }
    },
    openTimePicker() {
      let year, month, day, hour, minute
      // 从 form.date 解析当前选择位置，初始化 picker-view
      const m = this.form.date.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/)
      if (m) {
        year = parseInt(m[1], 10)
        month = parseInt(m[2], 10)
        day = parseInt(m[3], 10)
        hour = parseInt(m[4], 10)
        minute = parseInt(m[5], 10)
      } else {
        // fallback：取现在
        const now = new Date()
        year = now.getFullYear()
        month = now.getMonth() + 1
        day = now.getDate()
        hour = now.getHours()
        minute = now.getMinutes()
      }
      // 先更新日范围为当前月份的正确天数
      this.dayRange = this.getDaysInMonth(year, month)
      // 确保选中天数不超过该月实际天数
      const safeDay = Math.min(day, this.dayRange.length)
      const yearIdx = Math.max(0, this.yearRange.indexOf(year))
      this.timePickerValue = [yearIdx, month - 1, safeDay - 1, hour, minute]
      this.timePickerSnapshot = [yearIdx, month - 1, safeDay - 1, hour, minute]
      this.timePickerVisible = true
    },
    closeTimePicker() {
      this.timePickerVisible = false
    },
    confirmTimePicker() {
      const [yi, mi, di, hi, mni] = this.timePickerSnapshot || this.timePickerValue
      const year = this.yearRange[yi]
      const month = this.monthRange[mi]
      const day = this.dayRange[di]
      const hour = hi
      const minute = mni
      this.form.date = `${year}-${this.pad(month)}-${this.pad(day)} ${this.pad(hour)}:${this.pad(minute)}:00`
      this.timePickerVisible = false
    },
    pad(n) {
      return n < 10 ? '0' + n : '' + n
    },
    getDaysInMonth(year, month) {
      // 根据年份和月份动态计算该月的天数
      const daysInMonth = new Date(year, month, 0).getDate()
      return Array.from({ length: daysInMonth }, (_, i) => i + 1)
    },
    onConfirm() {
      // 寄语改为可选，不再做必填校验
      const monthKey = this.form.date.substring(0, 7)
      this.$emit('confirm', { ...this.form, monthKey })
      this.hide()
    }
  }
}
</script>

<style scoped>
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 999;
}

.modal-content {
  width: 100%;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  max-height: 80vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 40rpx;
  border-bottom: 1px solid #eee;
}

.modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.modal-close {
  font-size: 40rpx;
  color: #999;
  padding: 10rpx;
}

.modal-body {
  padding: 30rpx 40rpx;
  max-height: 50vh;
  overflow-y: auto;
}

.section-label {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.flower-picker {
  margin-bottom: 30rpx;
}

.flower-list {
  white-space: nowrap;
}

.flower-option {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 20rpx;
  margin-right: 16rpx;
  border-radius: 16rpx;
  background: #f5f5f5;
  border: 2px solid transparent;
}

.flower-option.active {
  border-color: #FFB7C5;
  background: #fff0f3;
}

.flower-emoji {
  font-size: 48rpx;
}

.flower-label {
  font-size: 22rpx;
  color: #666;
  margin-top: 4rpx;
}

.form-item {
  margin-bottom: 30rpx;
}

.input {
  width: 100%;
  padding: 20rpx;
  border: 1px solid #eee;
  border-radius: 12rpx;
  font-size: 28rpx;
}

.color-list {
  display: flex;
  gap: 20rpx;
  flex-wrap: wrap;
}

.color-dot {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  border: 2px solid transparent;
}

.color-dot.active {
  border-color: #333;
  transform: scale(1.1);
}

.picker-value {
  padding: 20rpx;
  border: 1px solid #eee;
  border-radius: 12rpx;
  font-size: 28rpx;
  background: #fff;
}
.picker-value:active {
  background: #f5f5f5;
}

.modal-footer {
  display: flex;
  padding: 30rpx 40rpx;
  gap: 20rpx;
  border-top: 1px solid #eee;
}

.btn-cancel, .btn-confirm {
  flex: 1;
  padding: 24rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-confirm {
  background: linear-gradient(135deg, #FFB7C5, #FF8FA3);
  color: #fff;
}

/* ===== 自定义时间选择器弹层 ===== */
.time-picker-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.time-picker-panel {
  width: 100%;
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding-bottom: env(safe-area-inset-bottom);
}

.time-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 40rpx;
  border-bottom: 1px solid #eee;
}

.time-picker-cancel {
  font-size: 28rpx;
  color: #999;
}

.time-picker-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.time-picker-confirm {
  font-size: 28rpx;
  color: #FF6B9D;
  font-weight: bold;
}

.time-picker-view {
  width: 100%;
  height: 400rpx;
}

.picker-column-item {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  color: #333;
  line-height: 80rpx;
}
</style>
