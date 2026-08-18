<template>
  <view v-if="visible" class="popover-mask" @tap="onMaskTap">
    <view class="popover" :class="direction" :style="popoverStyle" @tap.stop>
      <text class="popover-emoji">{{ flower.emoji }}</text>
      <text v-if="flower.name" class="popover-name">{{ flower.name }}</text>
      <text class="popover-date">{{ formatDate(flower.date) }}</text>
      <view v-if="flower.color" class="popover-color" :style="{ background: flower.color }"></view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'FlowerPopover',
  data() {
    return {
      visible: false,
      flower: {},
      position: { x: 0, y: 0 },
      direction: 'below'  // 'below' | 'above'
    }
  },
  computed: {
    popoverStyle() {
      return {
        left: this.position.x + 'px',
        top: this.position.y + 'px'
      }
    }
  },
  methods: {
    show(flower, position = {}) {
      this.flower = flower
      this.position = {
        x: position.x || 0,
        y: position.y || 0
      }
      this.direction = position.direction || 'below'
      this.visible = true
    },
    hide() {
      this.visible = false
    },
    onMaskTap() {
      this.hide()
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      const d = new Date(dateStr)
      const month = d.getMonth() + 1
      const day = d.getDate()
      // 兼容两种格式：只有日期 "YYYY-MM-DD" / 带时分秒 "YYYY-MM-DD HH:mm:ss"
      if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(dateStr)) {
        const timePart = dateStr.substring(11, 19)
        return `${month}月${day}日 ${timePart}`
      }
      return `${month}月${day}日`
    }
  }
}
</script>

<style scoped>
.popover-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
  pointer-events: auto;
}

.popover {
  position: fixed;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx 32rpx;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 160rpx;
  max-width: 70vw;
  z-index: 201;
}

/* 弹在花朵下方 12px */
.popover.below {
  transform: translate(-50%, 12px);
}
.popover.below::after {
  content: '';
  position: absolute;
  top: -12rpx;
  left: 50%;
  transform: translateX(-50%);
  border: 12rpx solid transparent;
  border-bottom-color: #fff;
}

/* 弹在花朵上方 12px */
.popover.above {
  transform: translate(-50%, calc(-100% - 12px));
}
.popover.above::after {
  content: '';
  position: absolute;
  bottom: -12rpx;
  left: 50%;
  transform: translateX(-50%);
  border: 12rpx solid transparent;
  border-top-color: #fff;
}

.popover-emoji {
  font-size: 40px;
  margin-bottom: 8rpx;
}

.popover-name {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 4rpx;
  word-break: break-all;
  text-align: center;
}

.popover-date {
  font-size: 22rpx;
  color: #999;
}

.popover-color {
  width: 40rpx;
  height: 8rpx;
  border-radius: 4rpx;
  margin-top: 12rpx;
}
</style>
