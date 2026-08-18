<template>
  <view class="page">
    <!-- 顶部导航 -->
    <view class="nav-bar">
      <view class="nav-back" @tap="goBack">
        <text class="back-icon">←</text>
      </view>
      <text class="nav-title">{{ currentYear }}年{{ currentMonth }}月</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 月份切换 -->
    <view class="month-nav">
      <view class="nav-btn" @tap="prevMonth">
        <text>‹</text>
      </view>
      <text class="current-label">{{ currentYear }}.{{ String(currentMonth).padStart(2, '0') }}</text>
      <view class="nav-btn" @tap="nextMonth">
        <text>›</text>
      </view>
    </view>

    <!-- 星期表头 -->
    <view class="week-header">
      <text v-for="day in weekDays" :key="day" class="week-day">{{ day }}</text>
    </view>

    <!-- 日历网格 -->
    <view class="calendar-grid">
      <view
        v-for="(item, index) in calendarDays"
        :key="index"
        class="day-cell"
        :class="{
          'is-empty': !item.date,
          'is-today': item.isToday,
          'has-flower': item.hasFlower,
          'is-selected': selectedDay === item.date
        }"
        @tap="onDayTap(item)"
      >
        <text v-if="item.date" class="day-text">{{ item.day }}</text>
        <view v-if="item.hasFlower" class="flower-dot"></view>
      </view>
    </view>

<!-- 当日花朵列表（名字/寄语不在此展示，仅在详情浮层 FlowerPopover 展示） -->
      <view v-if="selectedDayFlowers.length > 0" class="day-flowers">
        <text class="day-flowers-title">{{ selectedDateText }} 的想念</text>
        <view class="flower-list">
          <view
            v-for="flower in selectedDayFlowers"
            :key="flower._id"
            class="flower-item"
          >
            <text class="flower-emoji">{{ flower.emoji }}</text>
          </view>
        </view>
      </view>
  </view>
</template>

<script>
import storeFlower from '../../store/flowers.js'

export default {
  data() {
    const now = new Date()
    return {
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1,
      flowerDays: [],      // 有花的日期列表
      dayFlowers: [],      // 当天花朵列表
      selectedDay: null,
      weekDays: ['日', '一', '二', '三', '四', '五', '六']
    }
  },
  computed: {
    currentMonthKey() {
      return `${this.currentYear}-${String(this.currentMonth).padStart(2, '0')}`
  },
    calendarDays() {
      const year = this.currentYear
      const month = this.currentMonth
      const firstDay = new Date(year, month - 1, 1).getDay()
      const daysInMonth = new Date(year, month, 0).getDate()

      const days = []
      // 空白格子
      for (let i = 0; i < firstDay; i++) {
        days.push({ date: null })
      }
      // 日期格子
      const today = new Date()
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
        days.push({
          date: dateStr,
          day: d,
          isToday: year === today.getFullYear() && month === today.getMonth() + 1 && d === today.getDate(),
          hasFlower: this.flowerDays.includes(dateStr)
        })
      }
      return days
    },
    selectedDateText() {
      if (!this.selectedDay) return ''
      const [, m, d] = this.selectedDay.split('-')
      return `${parseInt(m)}月${parseInt(d)}日`
    },
    selectedDayFlowers() {
      if (!this.selectedDay) return []
      return this.dayFlowers
    }
  },
  onLoad(options) {
    // 优先读 URL 参数，其次读全局月
    if (options.monthKey && options.monthKey.includes('-')) {
      const [year, month] = options.monthKey.split('-').map(Number)
      this.currentYear = year
      this.currentMonth = month
    }
    this.loadFlowerDays()
  },
  methods: {
    async loadFlowerDays() {
      console.log('[calendar] loadFlowerDays start, monthKey:', this.currentMonthKey)
      try {
        const res = await uni.cloud.callFunction({
          name: 'getCalendarDays',
          data: { monthKey: this.currentMonthKey }
        })
        console.log('[calendar] loadFlowerDays result:', res.result)
        if (res.result.success) {
          this.flowerDays = res.result.data
          console.log('[calendar] flowerDays updated:', this.flowerDays)
        }
      } catch (e) {
        console.error('loadFlowerDays failed:', e)
      }
    },

    async loadDayFlowers(date) {
      try {
        const res = await uni.cloud.callFunction({
          name: 'getFlowers',
          data: { monthKey: this.currentMonthKey, date }
        })
        if (res.result.success) {
          this.dayFlowers = res.result.data
        }
      } catch (e) {
        console.error('loadDayFlowers failed:', e)
      }
    },

    onDayTap(item) {
      if (!item.date) return
      if (this.selectedDay === item.date) {
        this.selectedDay = null
        this.dayFlowers = []
        return
      }
      this.selectedDay = item.date
      this.loadDayFlowers(item.date)
    },

    prevMonth() {
      const oldKey = this.currentMonthKey
      if (this.currentMonth === 1) {
        this.currentMonth = 12
        this.currentYear--
      } else {
        this.currentMonth--
      }
      console.log('[calendar] prevMonth:', oldKey, '->', this.currentMonthKey)
      storeFlower.setCurrentMonthKey(this.currentMonthKey)
      this.selectedDay = null
      this.dayFlowers = []
      this.loadFlowerDays()
    },

    nextMonth() {
      const oldKey = this.currentMonthKey
      if (this.currentMonth === 12) {
        this.currentMonth = 1
        this.currentYear++
      } else {
        this.currentMonth++
      }
      console.log('[calendar] nextMonth:', oldKey, '->', this.currentMonthKey)
      storeFlower.setCurrentMonthKey(this.currentMonthKey)
      this.selectedDay = null
      this.dayFlowers = []
      this.loadFlowerDays()
    },

    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #FDF8F5;
}

.nav-bar {
  position: sticky;
  top: 0;
  height: 88rpx;
  background: rgba(253, 248, 245, 0.95);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  padding-top: env(safe-area-inset-top);
  z-index: 50;
}

.nav-back {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 40rpx;
  color: #333;
}

.nav-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
}

.nav-placeholder {
  width: 60rpx;
}

.month-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30rpx 0 20rpx;
  gap: 40rpx;
}

.nav-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  color: #FFB7C5;
}

.current-label {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  min-width: 160rpx;
  text-align: center;
}

.week-header {
  display: flex;
  padding: 0 16rpx;
  margin-bottom: 10rpx;
}

.week-day {
  flex: 1;
  text-align: center;
  font-size: 24rpx;
  color: #999;
  padding: 10rpx 0;
}

.calendar-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 0 16rpx;
}

.day-cell {
  width: calc(100% / 7);
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.day-cell.is-empty {
  /* 空白格子 */
}

.day-text {
  font-size: 30rpx;
  color: #333;
}

.day-cell.is-today .day-text {
  color: #FFB7C5;
  font-weight: bold;
}

.day-cell.is-selected {
  background: #FFE4EA;
  border-radius: 50%;
}

.flower-dot {
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background: #FF8FA3;
  position: absolute;
  bottom: 12rpx;
}

.day-flowers {
  margin-top: 40rpx;
  padding: 30rpx;
  background: #fff;
  border-radius: 24rpx;
  margin-left: 20rpx;
  margin-right: 20rpx;
}

.day-flowers-title {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  display: block;
  margin-bottom: 20rpx;
}

.flower-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.flower-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 20rpx;
  background: #FFF5F7;
  border-radius: 30rpx;
}

.flower-emoji {
  font-size: 28rpx;
}

.flower-name {
  font-size: 26rpx;
  color: #666;
}
</style>
