const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { monthKey, date, _checkIndex } = event

  try {
    // 索引验证：传入 _checkIndex=true 可在调试时验证索引使用情况
    // 正常调用时不要传此参数
    if (_checkIndex && monthKey) {
      try {
        const explainRes = await db.collection('flowers')
          .where({ _openid: wxContext.OPENID, monthKey: monthKey })
          .explain()
        console.log('[getFlowers] index explain:', JSON.stringify(explainRes))
      } catch (explainErr) {
        console.warn('[getFlowers] explain 失败:', explainErr.message)
      }
    }

    const where = {
      _openid: wxContext.OPENID,
      deleted: db.command.neq(true)
    }

    if (monthKey) {
      where.monthKey = monthKey
    }
    if (date) {
      // 兼容旧格式 "YYYY-MM-DD" 与新格式 "YYYY-MM-DD HH:mm:ss"
      // 云数据库不支持前缀匹配，用正则 "^YYYY-MM-DD" 兜底
      where.date = db.RegExp({
        regexp: `^${date}`,
        options: ''
      })
    }

    const res = await db.collection('flowers')
      .where(where)
      .orderBy('createdAt', 'desc')
      .get()

    return {
      success: true,
      data: res.data,
      total: res.data.length
    }
  } catch (e) {
    console.error('[getFlowers] 内部错误:', e.message)
    return { success: false, error: '服务暂时不可用，请稍后重试' }
  }
}
