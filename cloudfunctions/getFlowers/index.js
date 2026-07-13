const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { monthKey, date } = event

  console.log('[getFlowers] monthKey:', monthKey, 'date:', date)
  console.log('[getFlowers] OPENID:', wxContext.OPENID)

  let where = {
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

  console.log('[getFlowers] where:', JSON.stringify(where))

  try {
    const res = await db.collection('flowers')
      .where(where)
      .orderBy('createdAt', 'desc')
      .get()

    console.log('[getFlowers] found count:', res.data.length)
    console.log('[getFlowers] first record:', JSON.stringify(res.data[0] || null))

    return {
      success: true,
      data: res.data,
      total: res.data.length
    }
  } catch (e) {
    return { success: false, error: e.message }
  }
}
