<template>
  <view v-if="visible" class="modal-mask" @tap="onMaskTap">
    <view class="modal-content" @tap.stop>
      <view class="modal-header">
        <text class="modal-title">修改花名</text>
        <text class="modal-close" @tap="onClose">✕</text>
      </view>

      <view class="modal-body">
        <view class="preview-section">
          <text class="preview-emoji">{{ form.emoji }}</text>
        </view>

        <view class="form-item">
          <view class="section-label">花名 / 寄语</view>
          <input
            v-model="form.name"
            class="input"
            placeholder="给这朵花起个名字"
            maxlength="20"
          />
        </view>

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
      </view>

      <view class="modal-footer">
        <button class="btn-delete" @tap="onDelete">删除</button>
        <button class="btn-save" @tap="onSave">保存</button>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'EditModal',
  data() {
    return {
      visible: false,
      flowerId: null,
      form: {
        emoji: '',
        name: '',
        color: ''
      },
      colorOptions: [
        '#FFB7C5', '#FF6B6B', '#FFA500', '#FFD700',
        '#90EE90', '#87CEEB', '#DDA0DD', '#FFFFFF'
      ]
    }
  },
  methods: {
    show(flower) {
      this.flowerId = flower._id
      this.form.emoji = flower.emoji || ''
      this.form.name = flower.name || ''
      this.form.color = flower.color || '#FFB7C5'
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
    onSave() {
      if (!this.form.name.trim()) {
        uni.showToast({ title: '请输入花名', icon: 'none' })
        return
      }
      this.$emit('save', {
        id: this.flowerId,
        name: this.form.name.trim(),
        color: this.form.color
      })
      this.hide()
    },
    onDelete() {
      uni.showModal({
        title: '确认删除',
        content: '删除后无法恢复，确定要删除这朵花吗？',
        confirmColor: '#FF6B6B',
        success: (res) => {
          if (res.confirm) {
            this.$emit('delete', { id: this.flowerId })
            this.hide()
          }
        }
      })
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
}

.preview-section {
  display: flex;
  justify-content: center;
  padding: 20rpx 0 30rpx;
}

.preview-emoji {
  font-size: 60px;
}

.form-item {
  margin-bottom: 30rpx;
}

.section-label {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 16rpx;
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

.modal-footer {
  display: flex;
  padding: 30rpx 40rpx;
  gap: 20rpx;
  border-top: 1px solid #eee;
}

.btn-delete, .btn-save {
  flex: 1;
  padding: 24rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
}

.btn-delete {
  background: #fff0f0;
  color: #FF6B6B;
}

.btn-save {
  background: linear-gradient(135deg, #FFB7C5, #FF8FA3);
  color: #fff;
}
</style>
