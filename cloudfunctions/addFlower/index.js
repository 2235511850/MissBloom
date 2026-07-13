const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

/**
 * 从日期字符串获取 monthKey（YYYY-MM）
 */
function getMonthKey(dateStr) {
  return dateStr.substring(0, 7)
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { emoji, name, color, date, x, y, zIndex } = event

  // name（寄语）改为可选；emoji 和 date 仍必填
  if (!emoji || !date) {
    return {
      success: false,
      error: '缺少必填参数'
    }
  }

  // 兼容 name 为 undefined / null / 空字符串
  const safeName = (name && typeof name === 'string') ? name.trim() : ''

  try {
    const monthKey = getMonthKey(date)
    const createdAt = new Date(date).getTime()
    const OPENID = wxContext.OPENID

    console.log('[addFlower] OPENID:', OPENID, 'emoji:', emoji)

    const res = await db.collection('flowers').add({
      data: {
        _openid: OPENID,
        emoji,
        name: safeName,
        color: color || '#FFB7C5',
        date,
        monthKey,
        x: x || 160,
        y: y || 240,
        zIndex: zIndex || 1,
        createdAt,
        updatedAt: createdAt
      }
    })

    return {
      success: true,
      data: {
        _id: res._id,
        emoji,
        name: safeName,
        color: color || '#FFB7C5',
        date,
        monthKey,
        x: x || 160,
        y: y || 240,
        zIndex: zIndex || 1,
        createdAt,
        updatedAt: createdAt
      }
    }
  } catch (e) {
    return {
      success: false,
      error: e.message
    }
  }
}
