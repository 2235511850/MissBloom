/**
 * 花朵数据状态管理
 */
import { getCurrentMonthKey } from '../utils/db.js'

const state = {
  flowers: [],           // 当前月份的花朵列表
  currentMonthKey: getCurrentMonthKey(),
  loading: false,
  error: null
}

const getters = {
  flowerCount: (state) => state.flowers.length,
  hasFlowers: (state) => state.flowers.length > 0
}

const actions = {
  async loadFlowers({ commit }, monthKey) {
    commit('setLoading', true)
    commit('setError', null)

    try {
      const res = await uni.cloud.callFunction({
        name: 'getFlowers',
        data: { monthKey }
      })

      if (res.result.success) {
        commit('setFlowers', res.result.data)
      } else {
        commit('setError', '加载失败')
      }
    } catch (e) {
      commit('setError', e.message || '加载失败')
    } finally {
      commit('setLoading', false)
    }
  },

  async addFlower({ commit, state }, flowerData) {
    try {
      const res = await uni.cloud.callFunction({
        name: 'addFlower',
        data: flowerData
      })

      if (res.result.success) {
        commit('addFlower', res.result.data)
        return { success: true, data: res.result.data }
      } else {
        return { success: false, error: res.result.error }
      }
    } catch (e) {
      return { success: false, error: e.message }
    }
  },

  async updateFlower({ commit }, { id, updates }) {
    try {
      const res = await uni.cloud.callFunction({
        name: 'updateFlower',
        data: { id, updates }
      })

      if (res.result.success) {
        commit('updateFlower', { id, updates })
        return { success: true }
      } else {
        return { success: false, error: res.result.error }
      }
    } catch (e) {
      return { success: false, error: e.message }
    }
  }
}

const mutations = {
  setFlowers(state, flowers) {
    state.flowers = flowers
  },
  addFlower(state, flower) {
    state.flowers.unshift(flower)
  },
  updateFlower(state, { id, updates }) {
    const index = state.flowers.findIndex(f => f._id === id)
    if (index !== -1) {
      state.flowers[index] = { ...state.flowers[index], ...updates }
    }
  },
  setLoading(state, loading) {
    state.loading = loading
  },
  setError(state, error) {
    state.error = error
  }
}

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
}
