/**
 * 云数据库集合名称
 */
export const COLLECTION_FLOWERS = 'flowers'

/**
 * 获取当前月份的 monthKey
 * @returns {string} "YYYY-MM"
 */
export function getCurrentMonthKey() {
  return getGlobalMonth()
}

/**
 * 获取全局月（跨页面同步）
 */
export function getGlobalMonth() {
  try {
    return uni.getStorageSync('globalMonth') || getCurrentYYYYMM()
  } catch {
    return getCurrentYYYYMM()
  }
}

/**
 * 设置全局月
 */
export function setGlobalMonth(monthKey) {
  try {
    uni.setStorageSync('globalMonth', monthKey)
  } catch {}
}

export function getCurrentYYYYMM() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

/**
 * 将日期转为 monthKey
 * @param {Date} date
 * @returns {string} "YYYY-MM"
 */
export function dateToMonthKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

/**
 * 解析 monthKey 为 year 和 month
 * @param {string} monthKey "YYYY-MM"
 * @returns {{ year: number, month: number }}
 */
export function parseMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return { year, month }
}

/**
 * 调用云函数
 * @param {string} name 云函数名
 * @param {object} data 参数
 * @returns {Promise<any>}
 */
export async function callFunction(name, data = {}) {
  return await uni.cloud.callFunction({
    name,
    data
  })
}
