<template>
  <view
    class="flower"
    :style="flowerStyle"
    @tap="onTap"
    @longpress="onLongPress"
  >
    <image
      class="flower-image"
      :src="flowerData.emoji || '/static/flower.png'"
      mode="aspectFit"
    />
    <view v-if="showName" class="flower-name">{{ flowerData.name }}</view>
  </view>
</template>

<script>
export default {
  name: 'FlowerItem',
  props: {
    flowerData: {
      type: Object,
      required: true
    },
    showName: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    flowerStyle() {
      return {
        left: `${this.flowerData.x || 0}px`,
        top: `${this.flowerData.y || 0}px`,
        zIndex: this.flowerData.zIndex || 1
      }
    }
  },
  methods: {
    onTap() {
      this.$emit('tap', this.flowerData)
    },
    onLongPress() {
      this.$emit('longpress', this.flowerData)
    }
  }
}
</script>

<style scoped>
.flower {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translate(-50%, -50%);
  transition: transform 0.2s;
}

.flower:active {
  transform: translate(-50%, -50%) scale(1.1);
}

.flower-image {
  width: 50px;
  height: 50px;
}

.flower-name {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
  text-align: center;
  max-width: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
