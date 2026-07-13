const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

/**
 * 返回指定月份中有花的所有日期（去重）
 * @param {string} monthKey "YYYY-MM"
 */
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { monthKey } = event

  if (!monthKey) {
    return { success: false, error: '缺少 monthKey 参数' }
  }

  try {
    const res = await db.collection('flowers')
      .where({
        monthKey,
        deleted: db.command.neq(true)
      })
      .field({ date: true })
      .get()

    // 按日期去重（兼容 "YYYY-MM-DD" 与 "YYYY-MM-DD HH:mm:ss" 两种格式）
    const dateSet = new Set()
    res.data.forEach(flower => {
      if (flower.date) {
        dateSet.add(flower.date.substring(0, 10))
      }
    })

    return {
      success: true,
      data: Array.from(dateSet)
    }
  } catch (e) {
    return { success: false, error: e.message }
  }
}
