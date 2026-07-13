<template>
  <view class="page" :style="{ background: bgColor }">
    <!-- 顶部导航 -->
    <view class="nav-bar">
      <text class="nav-title">想念花海</text>
      <view class="nav-icon" @tap="goCalendar">
        <text>📅</text>
      </view>
    </view>

    <!-- 花朵画布 -->
    <view class="garden">
      <!-- 花朵列表（名字/寄语不在花海里展示，仅在详情浮层展示） -->
      <view
        v-for="flower in flowers"
        :key="flower._id"
        class="flower-wrapper"
        :style="{
          left: flower.x + 'px',
          top: flower.y + 'px',
          zIndex: flower.zIndex
        }"
        @tap.stop="onFlowerTap(flower, $event)"
        @longpress.stop="onFlowerLongPress(flower)"
      >
        <text class="flower-emoji">{{ flower.emoji }}</text>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && flowers.length === 0" class="empty-state">
        <text class="empty-emoji">🌱</text>
        <text class="empty-text">这片花园还没有花</text>
        <text class="empty-hint">点击下方按钮种下第一朵想念</text>
      </view>
    </view>

    <!-- 月份指示器 -->
    <view class="month-badge">
      <text class="month-text">{{ currentMonthText }}</text>
      <text class="flower-count">{{ flowers.length }} 朵花</text>
    </view>

    <!-- 悬浮种花按钮 -->
    <view class="fab" @tap="showPlantModal">
      <text class="fab-icon">✿</text>
    </view>

    <!-- 种花弹窗 -->
    <PlantModal ref="plantModal" @confirm="onPlantConfirm" />

    <!-- 花朵详情浮层 -->
    <FlowerPopover ref="flowerPopover" />

    <!-- 编辑弹窗 -->
    <EditModal ref="editModal" @save="onEditSave" @delete="onEditDelete" />
  </view>
</template>

<script>
import { getCurrentMonthKey, setGlobalMonth, dateToMonthKey } from '../../utils/db.js'
import PlantModal from '../../components/PlantModal/PlantModal.vue'
import FlowerPopover from '../../components/FlowerPopover/FlowerPopover.vue'
import EditModal from '../../components/EditModal/EditModal.vue'

export default {
  components: { PlantModal, FlowerPopover, EditModal },
  data() {
    return {
      flowers: [],
      loading: false,
      currentMonthKey: getCurrentMonthKey()
    }
  },
  computed: {
    currentMonthText() {
      const [year, month] = this.currentMonthKey.split('-')
      return `${year}年${parseInt(month)}月`
    },
    bgColor() {
      return '#FDF8F5'
    }
  },
  onLoad() {
    this.loadFlowers()
  },
  onShow() {
    const month = getCurrentMonthKey()
    if (month !== this.currentMonthKey) {
      this.currentMonthKey = month
      this.loadFlowers()
    } else {
      this.loadFlowers()
    }
  },
  methods: {
    async loadFlowers() {
      this.loading = true
      try {
        const res = await uni.cloud.callFunction({
          name: 'getFlowers',
          data: { monthKey: this.currentMonthKey }
        })
        if (res.result.success) {
          this.flowers = res.result.data
        }
      } catch (e) {
        console.error('loadFlowers failed:', e)
      } finally {
        this.loading = false
      }
    },

    showPlantModal() {
      this.$refs.plantModal.show()
    },

    async onPlantConfirm(formData) {
      const x = 40 + Math.random() * 240
      const y = 100 + Math.random() * 400
      const zIndex = this.flowers.length + 1

      try {
        const res = await uni.cloud.callFunction({
          name: 'addFlower',
          data: {
            ...formData,
            x: Math.round(x),
            y: Math.round(y),
            zIndex
          }
        })

        if (res.result.success) {
          const newFlower = res.result.data
          if (newFlower.monthKey === this.currentMonthKey) {
            this.flowers.push(newFlower)
          }
          uni.showToast({ title: '种下想念', icon: 'success' })
        } else {
          uni.showToast({ title: res.result.error || '种花失败', icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '种花失败', icon: 'none' })
        console.error(e)
      }
    },

    onFlowerTap(flower, event) {
      // 拿到 tap 事件的视口坐标（已经是真实 px）
      const touch = event && event.changedTouches && event.changedTouches[0]
      const clientX = touch ? touch.clientX : (flower.x || 0)
      const clientY = touch ? touch.clientY : (flower.y || 0)
      // 弹在花朵正下方 12px，避免被手指或表情遮挡
      this.$refs.flowerPopover.show(flower, {
        x: clientX,
        y: clientY,
        direction: 'below'
      })
    },

    onFlowerLongPress(flower) {
      this.$refs.flowerPopover.hide()
      this.$refs.editModal.show(flower)
    },

    async onEditSave({ id, name, color }) {
      try {
        const res = await uni.cloud.callFunction({
          name: 'updateFlower',
          data: { id, updates: { name, color } }
        })
        if (res.result.success) {
          const idx = this.flowers.findIndex(f => f._id === id)
          if (idx !== -1) {
            this.flowers[idx].name = name
            this.flowers[idx].color = color
          }
          uni.showToast({ title: '保存成功', icon: 'success' })
        } else {
          uni.showToast({ title: res.result.error || '保存失败', icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '保存失败', icon: 'none' })
      }
    },

    async onEditDelete({ id }) {
      try {
        const res = await uni.cloud.callFunction({
          name: 'updateFlower',
          data: { id, updates: { deleted: true } }
        })
        if (res.result.success) {
          this.flowers = this.flowers.filter(f => f._id !== id)
          uni.showToast({ title: '已删除', icon: 'success' })
        } else {
          uni.showToast({ title: res.result.error || '删除失败', icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '删除失败', icon: 'none' })
      }
    },

    goCalendar() {
      uni.navigateTo({ url: `/pages/calendar/calendar?monthKey=${this.currentMonthKey}` })
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  position: relative;
}

.nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 88rpx;
  background: rgba(253, 248, 245, 0.95);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: env(safe-area-inset-top);
  z-index: 50;
}

.nav-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
}

.nav-icon {
  position: absolute;
  right: 32rpx;
  top: 50%;
  transform: translateY(-50%);
  padding: 10rpx;
  font-size: 36rpx;
}

.garden {
  position: relative;
  width: 100%;
  height: 100vh;
  padding-top: 88rpx;
  box-sizing: border-box;
}

.flower-wrapper {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translate(-50%, -50%);
  transition: transform 0.2s;
}

.flower-wrapper:active {
  transform: translate(-50%, -50%) scale(1.1);
}

.flower-emoji {
  font-size: 50px;
  line-height: 1;
}

.flower-name {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
  max-width: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
}

.empty-state {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-emoji {
  font-size: 80px;
  margin-bottom: 20px;
}

.empty-text {
  font-size: 18px;
  color: #999;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 14px;
  color: #ccc;
}

.month-badge {
  position: fixed;
  top: 120rpx;
  left: 20px;
  background: rgba(255, 255, 255, 0.9);
  padding: 12px 20px;
  border-radius: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.month-text {
  font-size: 16px;
  color: #333;
  font-weight: bold;
  display: block;
}

.flower-count {
  font-size: 12px;
  color: #999;
}

.fab {
  position: fixed;
  right: 30px;
  bottom: 80px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFB7C5, #FF8FA3);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(255, 183, 197, 0.6);
  z-index: 100;
}

.fab:active {
  transform: scale(0.95);
}

.fab-icon {
  font-size: 28px;
  color: #fff;
}
</style>
