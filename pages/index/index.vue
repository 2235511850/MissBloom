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

    <!-- Loading 遮罩（加载数据时） -->
    <view v-if="loading" class="loading-overlay">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>

    <!-- Submitting 遮罩（提交操作时：种花/编辑/删除） -->
    <view v-if="submitting" class="loading-overlay">
      <view class="loading-spinner"></view>
      <text class="loading-text">处理中...</text>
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
import { getCurrentMonthKey } from '../../utils/db.js'
import storeFlower from '../../store/flowers.js'
import PlantModal from '../../components/PlantModal/PlantModal.vue'
import FlowerPopover from '../../components/FlowerPopover/FlowerPopover.vue'
import EditModal from '../../components/EditModal/EditModal.vue'

export default {
  components: { PlantModal, FlowerPopover, EditModal },
  data() {
    return {
      submitting: false,
      localFlowers: [],
      localLoading: false,
      localMonthKey: uni.$flowerState.currentMonthKey,
      storeVersion: 0,  // 用于触发 flowers 更新
      loadingVersion: 0  // 用于触发 loading 更新
    }
  },
  computed: {
    flowers() {
      void this.storeVersion
      console.log('[index] flowers computed, storeVersion:', this.storeVersion, 'localFlowers:', this.localFlowers.length)
      return this.localFlowers
    },
    loading() {
      void this.loadingVersion
      console.log('[index] loading computed, loadingVersion:', this.loadingVersion, 'localLoading:', this.localLoading)
      return this.localLoading
    },
    currentMonthKey() {
      void this.storeVersion
      return this.localMonthKey
    },
    currentMonthText() {
      const [year, month] = this.localMonthKey.split('-')
      return `${year}年${parseInt(month)}月`
    },
    bgColor() {
      return '#FDF8F5'
    }
  },
  onLoad() {
    console.log('[index] onLoad called')
    this.syncFromStore()
    uni.$on('flowerStateChanged', () => {
      console.log('[index] flowerStateChanged event received')
      this.syncFromStore()
      this.$forceUpdate()
      this.$nextTick(() => {
        console.log('[index] after nextTick, localLoading:', this.localLoading)
      })
    })
  },
  onUnload() {
    uni.$off('flowerStateChanged')
  },
  onShow() {
    console.log('[index] onShow called')
    this.syncFromStore()
    storeFlower.loadFlowers()
  },
  mounted() {
    console.log('[index] mounted, localFlowers:', this.localFlowers.length)
  },
  methods: {
    syncFromStore() {
      console.log('[index] syncFromStore, store version:', uni.$flowerState._version, 'flowers:', uni.$flowerState.flowers.length, 'loading:', uni.$flowerState.loading)
      this.localFlowers = uni.$flowerState.flowers.slice()
      this.localLoading = uni.$flowerState.loading
      this.localMonthKey = uni.$flowerState.currentMonthKey
      this.storeVersion = uni.$flowerState._version
      this.loadingVersion = uni.$flowerState._version  // 同步更新
      console.log('[index] syncFromStore DONE, localLoading:', this.localLoading)
    },
    showPlantModal() {
      this.$refs.plantModal.show()
    },

    // 欧氏距离
    distEuclidean(a, b) {
      return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
    },

    // 圆盘采样：寻找满足最小间距的新位置
    generatePosition(existingFlowers) {
      const BOUNDS = { xMin: 40, xMax: 280, yMin: 100, yMax: 500 }
      const MIN_DIST = 28
      const MAX_RETRY = 30
      let best = null
      let bestMinDist = 0
      for (let i = 0; i < MAX_RETRY; i++) {
        const candidate = {
          x: BOUNDS.xMin + Math.random() * (BOUNDS.xMax - BOUNDS.xMin),
          y: BOUNDS.yMin + Math.random() * (BOUNDS.yMax - BOUNDS.yMin)
        }
        if (existingFlowers.length === 0) return candidate
        const minDist = Math.min(...existingFlowers.map(f => this.distEuclidean(candidate, f)))
        if (minDist >= MIN_DIST) return candidate
        if (minDist > bestMinDist) {
          best = candidate
          bestMinDist = minDist
        }
      }
      return best
    },

    async onPlantConfirm(formData) {
      this.submitting = true
      const pos = this.generatePosition(this.flowers)
      const x = Math.round(pos.x)
      const y = Math.round(pos.y)
      const zIndex = this.flowers.length + 1

      try {
        const res = await storeFlower.addFlower({
          ...formData,
          x,
          y,
          zIndex
        })

        if (res.success) {
          this.isDataDirty = false
          uni.showToast({ title: '种下想念', icon: 'success' })
        } else {
          uni.showToast({ title: res.error || '种花失败', icon: 'none' })
        }
      } finally {
        this.submitting = false
      }
    },

    onFlowerTap(flower, event) {
      const touch = event && event.changedTouches && event.changedTouches[0]
      const clientX = touch ? touch.clientX : (flower.x || 0)
      const clientY = touch ? touch.clientY : (flower.y || 0)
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
      this.submitting = true
      try {
        const res = await storeFlower.updateFlower({ id, updates: { name, color } })
        if (res.success) {
          this.isDataDirty = false
          uni.showToast({ title: '保存成功', icon: 'success' })
        } else {
          uni.showToast({ title: res.error || '保存失败', icon: 'none' })
        }
      } finally {
        this.submitting = false
      }
    },

    async onEditDelete({ id }) {
      this.submitting = true
      try {
        const res = await storeFlower.updateFlower({ id, updates: { deleted: true } })
        if (res.success) {
          const remaining = storeFlower.removeFlowerById(id)
          if (remaining.length > 0) {
            const batchUpdates = remaining.map((flower, index) => ({
              id: flower._id,
              updates: { zIndex: index + 1 }
            }))
            await storeFlower.batchUpdateFlower(batchUpdates)
          }
          this.isDataDirty = false
          uni.showToast({ title: '已删除', icon: 'success' })
        } else {
          uni.showToast({ title: res.error || '删除失败', icon: 'none' })
        }
      } finally {
        this.submitting = false
      }
    },

    goCalendar() {
      const monthKey = storeFlower.currentMonthKey
      console.log('[index] goCalendar, currentMonthKey:', monthKey)
      uni.navigateTo({ url: `/pages/calendar/calendar?monthKey=${monthKey}` })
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

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(253, 248, 245, 0.85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(255, 183, 197, 0.3);
  border-top-color: #FFB7C5;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  margin-top: 16px;
  font-size: 14px;
  color: #999;
}

@keyframes spin {
  to { transform: rotate(360deg); }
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
