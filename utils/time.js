/**
 * 时间格式化工具
 */

/**
 * 格式化时间戳为可读字符串
 * @param {number} timestamp 毫秒时间戳
 * @param {string} format "YYYY-MM-DD" | "MM-DD" | "HH:mm" | "YYYY-MM-DD HH:mm:ss"
 * @returns {string}
 */
export function formatTime(timestamp, format = 'YYYY-MM-DD') {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  const second = String(date.getSeconds()).padStart(2, '0')

  switch (format) {
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`
    case 'MM-DD':
      return `${month}-${day}`
    case 'HH:mm':
      return `${hour}:${minute}`
    case 'YYYY-MM-DD HH:mm:ss':
      return `${year}-${month}-${day} ${hour}:${minute}:${second}`
    default:
      return `${year}-${month}-${day}`
  }
}

/**
 * 将 Date 对象格式化为 "YYYY-MM-DD HH:mm:ss"
 * @param {Date} date
 * @returns {string}
 */
export function formatDateTime(date) {
  if (!date) date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  const second = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

/**
 * 相对时间（如"3天前"）
 * @param {number} timestamp
 * @returns {string}
 */
export function relativeTime(timestamp) {
  const now = Date.now()
  const diff = now - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}天前`
  if (hours > 0) return `${hours}小时前`
  if (minutes > 0) return `${minutes}分钟前`
  return '刚刚'
}
