const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

/**
 * 校验日期格式：支持 YYYY-MM-DD 和 YYYY-MM-DD HH:mm:ss
 * @returns timestamp 或 null（无效）
 */
function parseDate(dateStr) {
  if (typeof dateStr !== 'string' || !dateStr.trim()) return null
  const ts = new Date(dateStr).getTime()
  if (isNaN(ts)) return null
  return ts
}

/**
 * 校验 emoji：非空字符串
 */
function validateEmoji(emoji) {
  return typeof emoji === 'string' && emoji.trim().length > 0
}

/**
 * 校验 x：数字，范围 0-500
 */
function validateX(x) {
  if (x === undefined || x === null) return true
  return typeof x === 'number' && isFinite(x) && x >= 0 && x <= 500
}

/**
 * 校验 y：数字，范围 0-1200
 */
function validateY(y) {
  if (y === undefined || y === null) return true
  return typeof y === 'number' && isFinite(y) && y >= 0 && y <= 1200
}

/**
 * 校验 zIndex：正整数
 */
function validateZIndex(zIndex) {
  if (zIndex === undefined || zIndex === null) return true
  return typeof zIndex === 'number' && isFinite(zIndex) && Number.isInteger(zIndex) && zIndex > 0
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { emoji, name, color, date, x, y, zIndex } = event

  // 必填参数校验
  if (!validateEmoji(emoji)) {
    return { success: false, error: 'emoji 参数无效' }
  }
  const dateTs = parseDate(date)
  if (dateTs === null) {
    return { success: false, error: 'date 参数无效' }
  }

  // 可选参数范围校验
  if (!validateX(x)) {
    return { success: false, error: 'x 参数超出范围（0-500）' }
  }
  if (!validateY(y)) {
    return { success: false, error: 'y 参数超出范围（0-1200）' }
  }
  if (!validateZIndex(zIndex)) {
    return { success: false, error: 'zIndex 参数无效（需正整数）' }
  }

  // 兼容 name 为 undefined / null / 空字符串
  const safeName = (name && typeof name === 'string') ? name.trim() : ''

  try {
    // 先校验 date 通过后再提取 monthKey（避免空字符串或无效格式导致 monthKey 为空/错误）
    const monthKey = new Date(dateTs).toISOString().substring(0, 7)
    const createdAt = dateTs
    const OPENID = wxContext.OPENID

    const safeX = typeof x === 'number' ? x : 160
    const safeY = typeof y === 'number' ? y : 240
    const safeZIndex = typeof zIndex === 'number' ? zIndex : 1

    const res = await db.collection('flowers').add({
      data: {
        _openid: OPENID,
        emoji: emoji.trim(),
        name: safeName,
        color: color || '#FFB7C5',
        date,
        monthKey,
        x: safeX,
        y: safeY,
        zIndex: safeZIndex,
        createdAt,
        updatedAt: createdAt
      }
    })

    return {
      success: true,
      data: {
        _id: res._id,
        emoji: emoji.trim(),
        name: safeName,
        color: color || '#FFB7C5',
        date,
        monthKey,
        x: safeX,
        y: safeY,
        zIndex: safeZIndex,
        createdAt,
        updatedAt: createdAt
      }
    }
  } catch (e) {
    console.error('[addFlower] unexpected error:', e.message)
    return { success: false, error: '服务暂时不可用，请稍后重试' }
  }
}
