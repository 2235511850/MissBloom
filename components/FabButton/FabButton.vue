<template>
  <view class="fab" :class="{ hidden: !visible }" @tap="onTap">
    <text class="fab-icon">{{ icon }}</text>
  </view>
</template>

<script>
export default {
  name: 'FabButton',
  props: {
    icon: {
      type: String,
      default: '✿'
    },
    visible: {
      type: Boolean,
      default: true
    }
  },
  methods: {
    onTap() {
      this.$emit('tap')
    }
  }
}
</script>

<style scoped>
.fab {
  position: fixed;
  right: 40rpx;
  bottom: 120rpx;
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFB7C5, #FF8FA3);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(255, 183, 197, 0.6);
  transition: all 0.3s;
  z-index: 100;
}

.fab:active {
  transform: scale(0.95);
}

.fab.hidden {
  opacity: 0;
  transform: scale(0);
  pointer-events: none;
}

.fab-icon {
  font-size: 48rpx;
  color: #fff;
}
</style>
