/**
 * 主题状态管理（深色/浅色）
 */

const THEME_KEY = 'missbloom_theme'

const state = {
  isDark: false
}

const getters = {
  themeClass: (state) => state.isDark ? 'dark' : 'light',
  bgColor: (state) => state.isDark ? '#1a1a2e' : '#FDF8F5',
  textColor: (state) => state.isDark ? '#eee' : '#333'
}

const actions = {
  initTheme({ commit }) {
    try {
      const saved = uni.getStorageSync(THEME_KEY)
      if (saved) {
        commit('setTheme', saved === 'dark')
      }
    } catch (e) {
      // ignore
    }
  },

  toggleTheme({ commit, state }) {
    const newTheme = !state.isDark
    commit('setTheme', newTheme)
    uni.setStorageSync(THEME_KEY, newTheme ? 'dark' : 'light')
  },

  setTheme({ commit }, isDark) {
    commit('setTheme', isDark)
    uni.setStorageSync(THEME_KEY, isDark ? 'dark' : 'light')
  }
}

const mutations = {
  setTheme(state, isDark) {
    state.isDark = isDark
  }
}

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
}
