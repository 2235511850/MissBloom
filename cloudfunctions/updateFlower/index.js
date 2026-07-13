const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { id, updates } = event

  if (!id) {
    return { success: false, error: '缺少 id 参数' }
  }

  if (!updates || Object.keys(updates).length === 0) {
    return { success: false, error: '缺少 updates 参数' }
  }

  try {
    if (updates.deleted) {
      await db.collection('flowers').doc(id).remove()
    } else {
      await db.collection('flowers').doc(id).update({
        data: {
          ...updates,
          updatedAt: Date.now()
        }
      })
    }

    return { success: true }
  } catch (e) {
    return { success: false, error: e.message }
  }
}
