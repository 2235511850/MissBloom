const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

function validateX(x) {
  if (x === undefined) return true
  return typeof x === 'number' && isFinite(x) && x >= 0 && x <= 500
}

function validateY(y) {
  if (y === undefined) return true
  return typeof y === 'number' && isFinite(y) && y >= 0 && y <= 1200
}

function validateZIndex(zIndex) {
  if (zIndex === undefined) return true
  return typeof zIndex === 'number' && isFinite(zIndex) && Number.isInteger(zIndex) && zIndex > 0
}

function validateUpdates(updates) {
  if (!validateX(updates.x)) return 'x 参数超出范围（0-500）'
  if (!validateY(updates.y)) return 'y 参数超出范围（0-1200）'
  if (!validateZIndex(updates.zIndex)) return 'zIndex 参数无效（需正整数）'
  return null
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { id, updates, batch } = event

  // 批量更新模式：批量重排 zIndex
  if (batch && Array.isArray(batch) && batch.length > 0) {
    const results = []
    try {
      for (const item of batch) {
        if (!item.id) continue
        const err = item.updates ? validateUpdates(item.updates) : null
        if (err) {
          results.push({ id: item.id, success: false, error: err })
          continue
        }
        await db.collection('flowers').doc(item.id).update({
          data: { ...item.updates, updatedAt: Date.now() }
        })
        results.push({ id: item.id, success: true })
      }
      return { success: true, results }
    } catch (e) {
      console.error('[updateFlower] batch update error:', e.message)
      return { success: false, error: '批量更新失败' }
    }
  }

  // 单条更新模式
  if (!id) {
    return { success: false, error: '缺少 id 参数' }
  }

  if (!updates || Object.keys(updates).length === 0) {
    return { success: false, error: '缺少 updates 参数' }
  }

  const updateError = validateUpdates(updates)
  if (updateError) {
    return { success: false, error: updateError }
  }

  try {
    if (updates.deleted) {
      await db.collection('flowers').doc(id).update({
        data: { deleted: true, updatedAt: Date.now() }
      })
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
    console.error('[updateFlower] unexpected error:', e.message)
    return { success: false, error: '服务暂时不可用，请稍后重试' }
  }
}
