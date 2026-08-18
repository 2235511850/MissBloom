# P1-1 Fix: z-index 删除后不复位

> **2026-07-21 更新**：问题修复后发现新引入的硬删除（`remove()`）与 batch 重排逻辑存在竞态 —— 删除成功后立即执行 batch 更新已删除记录会导致云函数操作不存在的文档。

## 问题

新花 `zIndex = flowers.length + 1`，删除中间的花后其他花的 zIndex 不更新。

长期使用后 zIndex 值越来越大，且删除中间花后新花的 zIndex 可能与现存花重复。

## 解决方案

**删除成功后，批量重排所有剩余花的 zIndex（1, 2, 3...）**。

---

## 第一次修复（v1）

### 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `pages/index/index.vue` | Edit | `onEditDelete` 删除成功后，构造 batch 更新，调用一次云函数批量重排 zIndex，并同步更新本地状态 |
| 2 | `cloudfunctions/updateFlower/index.js` | Edit | 新增 `batch` 模式：接收数组 `[{id, updates}]`，逐条更新后返回结果，无需循环调用 |

### 前端（index.vue）

```javascript
async onEditDelete({ id }) {
  const res = await uni.cloud.callFunction({
    name: 'updateFlower',
    data: { id, updates: { deleted: true } }
  })
  if (res.result.success) {
    // 1. 计算剩余花
    const remaining = this.flowers.filter(f => f._id !== id)
    // 2. 构造批量更新（zIndex 从 1 开始连续编号）
    const batchUpdates = remaining.map((flower, index) => ({
      id: flower._id,
      updates: { zIndex: index + 1 }
    }))
    // 3. 一次请求批量更新数据库
    if (batchUpdates.length > 0) {
      await uni.cloud.callFunction({
        name: 'updateFlower',
        data: { batch: batchUpdates }
      })
    }
    // 4. 同步更新本地状态
    remaining.forEach((flower, index) => { flower.zIndex = index + 1 })
    this.flowers = remaining
  }
}
```

### 后端（updateFlower/index.js）

```javascript
// 新增 batch 模式
if (batch && Array.isArray(batch) && batch.length > 0) {
  for (const item of batch) {
    await db.collection('flowers').doc(item.id).update({
      data: { ...item.updates, updatedAt: Date.now() }
    })
  }
  return { success: true, results }
}
```

---

## 第二次修复（v2）：硬删除 → 软删除

### 问题

v1 修复中 `updates.deleted = true` 时使用 `db.collection('flowers').doc(id).remove()`（硬删除）。

这导致 `onEditDelete` 删除成功后执行 batch 重排时，batch 操作的是已被物理删除的记录 —— 云函数侧 `remove()` 成功后，该文档从数据库中彻底消失，batch 更新调用会操作不存在的记录。数据库层面 zIndex 永远不连续（虽然视觉上没问题）。

### 解决方案

改用软删除（`deleted: true` 字段）代替硬删除。

- 更符合数据一致性原则
- 支持未来可能的"回收站"功能
- 已有 `deleted` 字段和 `getCalendarDays` 的过滤逻辑（`.where({ deleted: db.command.neq(true) })`）

### 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `cloudfunctions/updateFlower/index.js` | Edit | `updates.deleted = true` 时改为 `update({ deleted: true })`，不再 `remove()` |

### 改动内容

```diff
  try {
    if (updates.deleted) {
-     await db.collection('flowers').doc(id).remove()
+     await db.collection('flowers').doc(id).update({
+       data: { deleted: true, updatedAt: Date.now() }
+     })
    } else {
      await db.collection('flowers').doc(id).update({
        data: {
          ...updates,
          updatedAt: Date.now()
        }
      })
    }
```

## 验证步骤

1. 首页种 5 朵花 → 预期：zIndex 分别为 1, 2, 3, 4, 5
2. 删除第 3 朵花 → 预期：剩余 4 朵花的 zIndex 重排为 1, 2, 3, 4；被删记录 `deleted = true`（数据库可查）
3. 再种 1 朵花 → 预期：新花 zIndex = 5（而非 6）
4. 多次删除/添加后检查 → 预期：zIndex 始终从 1 连续编号，无重复、无跳跃
5. 进入日历页 → 预期：被软删除的花不再出现在有花日期列表中

## 边界与待验证

- 批量更新中某条失败不会回滚其他条（可接受，风险低）
- 大量花（如 50+）批量更新时网络开销可接受（单次请求 vs N 次循环调用）
- 云函数部署后需验证 batch 模式正常工作
- 软删除后未来可扩展"回收站"功能

## 经验更新

- 硬删除与批量更新混用存在竞态：先删除再更新会导致后续 batch 操作失效
- 软删除更符合云开发"幂等 + 可追溯"原则，应作为默认删除策略
