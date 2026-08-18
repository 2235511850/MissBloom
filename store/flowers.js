/**
 * 花朵数据统一状态管理
 * 
 * 设计原则：
 * - 这是唯一的花朵数据来源（single source of truth）
 * - 使用 uni.$ 全局响应式对象，跨页面/组件自动同步
 * - 组件通过 import storeFlower from '...' 访问
 * - 云函数调用集中在此，组件只负责 UI 交互
 */

import { getCurrentYYYYMM } from '../utils/db.js'

// 云函数调用配置
const CLOUD_CONFIG = {
  timeout: 10000,
  maxRetries: 2
}

async function callFunctionWithRetry(name, data, retries = CLOUD_CONFIG.maxRetries) {
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('请求超时')), CLOUD_CONFIG.timeout)
  })

  const callCloud = uni.cloud.callFunction({ name, data })

  try {
    return await Promise.race([callCloud, timeoutPromise])
  } catch (e) {
    if (retries > 0 && e.message === '请求超时') {
      return callFunctionWithRetry(name, data, retries - 1)
    }
    throw e
  }
}

function getInitialMonthKey() {
  try {
    return uni.getStorageSync('globalMonth') || getCurrentYYYYMM()
  } catch {
    return getCurrentYYYYMM()
  }
}

// 响应式状态对象 - 使用 Vue.observable 确保响应式
const flowerState = uni.$flowerState = uni.$flowerState || {
  flowers: [],
  currentMonthKey: getInitialMonthKey(),
  loading: false,
  error: null,
  _version: 0  // 版本号，用于触发响应式更新
}

// 如果 Vue 可用，使用 observable 确保响应式
if (typeof Vue !== 'undefined') {
  Vue.observable(flowerState)
} else if (typeof uni !== 'undefined' && uni.canIUse) {
  // uni-app 环境：手动触发更新机制
  console.log('[store] Using uni-app compatibility mode')
}

export const storeFlower = {
  get flowers() { return uni.$flowerState.flowers },
  get loading() { return uni.$flowerState.loading },
  get error() { return uni.$flowerState.error },
  get currentMonthKey() { return uni.$flowerState.currentMonthKey },
  get flowerCount() { return uni.$flowerState.flowers.length },
  get hasFlowers() { return uni.$flowerState.flowers.length > 0 },
  get version() { return uni.$flowerState._version },  // 版本号 getter

  setFlowers(flowers) {
    console.log('[store] setFlowers CALLED, new data length:', flowers.length, 'current flowers:', uni.$flowerState.flowers.length)
    uni.$flowerState.flowers = flowers
    uni.$flowerState._version++
    console.log('[store] setFlowers DONE, version:', uni.$flowerState._version, 'flowers:', uni.$flowerState.flowers.length)
    uni.$emit('flowerStateChanged')
  },

  setLoading(loading) {
    console.log('[store] setLoading:', loading)
    uni.$flowerState.loading = loading
    uni.$flowerState._version++
    uni.$emit('flowerStateChanged')
  },

  setError(error) {
    uni.$flowerState.error = error
    uni.$flowerState._version++
  },

  setCurrentMonthKey(monthKey) {
    uni.$flowerState.currentMonthKey = monthKey
    uni.$flowerState._version++
    try {
      uni.setStorageSync('globalMonth', monthKey)
    } catch {}
  },

  async loadFlowers(monthKey, { onSuccess } = {}) {
    const target = monthKey || uni.$flowerState.currentMonthKey
    console.log('[store] loadFlowers START, target:', target)
    this.setLoading(true)
    this.setError(null)

    try {
      console.log('[store] calling getFlowers cloud function...')
      const res = await callFunctionWithRetry('getFlowers', { monthKey: target })
      console.log('[store] getFlowers response received, success:', res.result.success, 'data length:', res.result.data?.length)

      if (res.result.success) {
        console.log('[store] calling setFlowers with', res.result.data.length, 'items')
        this.setFlowers(res.result.data)
        this.setCurrentMonthKey(target)
        console.log('[store] loadFlowers COMPLETE, state flowers count:', uni.$flowerState.flowers.length)
        if (onSuccess) onSuccess()
        return { success: true, data: res.result.data }
      } else {
        this.setError('加载失败')
        return { success: false, error: res.result.error }
      }
    } catch (e) {
      console.error('[store] getFlowers error:', e)
      this.setError(e.message || '加载失败')
      return { success: false, error: e.message }
    } finally {
      this.setLoading(false)
    }
  },

  async addFlower(flowerData) {
    try {
      const res = await callFunctionWithRetry('addFlower', flowerData)

      if (res.result.success) {
        if (res.result.data.monthKey === uni.$flowerState.currentMonthKey) {
          uni.$flowerState.flowers.push(res.result.data)
          uni.$flowerState._version++  // 触发响应式更新
          console.log('[store] addFlower 成功, 当前 flowers 数量:', uni.$flowerState.flowers.length)
        }
        return { success: true, data: res.result.data }
      } else {
        return { success: false, error: res.result.error }
      }
    } catch (e) {
      return { success: false, error: e.message }
    }
  },

  async updateFlower({ id, updates }) {
    try {
      const res = await callFunctionWithRetry('updateFlower', { id, updates })

      if (res.result.success) {
        const idx = uni.$flowerState.flowers.findIndex(f => f._id === id)
        if (idx !== -1) {
          uni.$flowerState.flowers[idx] = { ...uni.$flowerState.flowers[idx], ...updates }
        }
        return { success: true }
      } else {
        return { success: false, error: res.result.error }
      }
    } catch (e) {
      return { success: false, error: e.message }
    }
  },

  async batchUpdateFlower(batchUpdates) {
    try {
      const res = await callFunctionWithRetry('updateFlower', { batch: batchUpdates })
      return res.result.success
        ? { success: true }
        : { success: false, error: res.result.error }
    } catch (e) {
      return { success: false, error: e.message }
    }
  },

  removeFlowerById(id) {
    const remaining = uni.$flowerState.flowers.filter(f => f._id !== id)
    remaining.forEach((flower, index) => {
      flower.zIndex = index + 1
    })
    this.setFlowers(remaining)
    return remaining
  },

  addFlowerToLocal(flower) {
    uni.$flowerState.flowers.push(flower)
  }
}

export default storeFlower
