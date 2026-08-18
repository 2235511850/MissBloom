# P1-5 Fix: 优化 onShow 缓存策略

> 修复时间：260721
> 修复人：Agent
> P1 测试补充修复：260721（loadFlowers 成功后清脏标记）

---

## 问题描述

`pages/index/index.vue` 的 `onShow` 生命周期每次触发都调用 `loadFlowers()`，无任何缓存机制。用户从日历页切回首页时，即使数据未变也会重新请求，造成不必要的云函数调用和等待。

## 解决方案

引入**脏标记（dirty flag）** 机制：

| 状态 | 行为 |
|------|------|
| 月份切换 | 强制重新加载 |
| 月份不变 + 数据干净 | 使用缓存，不请求 |
| 月份不变 + 数据被标记为脏 | 重新加载 |

### 脏标记触发点

- `loadFlowers()` 成功后：`isDataDirty = false`
- 月份切换时：`isDataDirty = true`（隐式触发加载）
- 种花成功后：`isDataDirty = false`（乐观更新已同步）
- 编辑成功后：`isDataDirty = false`（乐观更新已同步）
- 删除成功后：`isDataDirty = false`（乐观更新已同步）

## 修改文件

| 文件 | 操作 |
|------|------|
| `store/flowers.js` | Edit |
| `pages/index/index.vue` | Edit |

### 关键改动

#### 1. `store/flowers.js` — `loadFlowers` 新增 `onSuccess` 回调

```javascript
// 修复前
async loadFlowers(monthKey) { ... }

// 修复后
async loadFlowers(monthKey, { onSuccess } = {}) {
  // ...
  if (res.result.success) {
    this.setFlowers(res.result.data)
    this.setCurrentMonthKey(target)
    if (onSuccess) onSuccess()   // ← 新增：成功回调
    return { success: true, data: res.result.data }
  }
  // ...
}
```

**为什么用回调而不是直接清脏标记**：脏标记 `isDataDirty` 是组件 `index.vue` 的 `data`，属于组件私有状态，store 无法直接修改。回调模式保持关注点分离，组件决定何时清脏。

#### 2. `pages/index/index.vue` — 调用处传入 `onSuccess`

```javascript
// 修复前
onShow() {
  if (month !== storeFlower.state.currentMonthKey) {
    this.isDataDirty = true
    storeFlower.loadFlowers(month)
  } else if (this.isDataDirty) {
    storeFlower.loadFlowers()
  }
}

// 修复后
onShow() {
  if (month !== storeFlower.state.currentMonthKey) {
    this.isDataDirty = true
    storeFlower.loadFlowers(month, { onSuccess: () => { this.isDataDirty = false } })
  } else if (this.isDataDirty) {
    storeFlower.loadFlowers(undefined, { onSuccess: () => { this.isDataDirty = false } })
  }
}
```

**P1 测试发现的遗漏**：首次 P1-5 修复只处理了 `index.vue` 侧的操作成功回调，但 `loadFlowers()` 云函数返回成功后将数据写入 store，**从未设置 `isDataDirty = false`**。导致从日历页返回后 `isDataDirty = true` 触发 `loadFlowers`，但调用后 `isDataDirty` 仍然为 `true`，下一次 `onShow` 再次触发不必要的加载，缓存策略完全失效。

## 验证步骤

1. 首页加载 → 预期：调用 `getFlowers`，显示 loading
2. 按 HOME 键切后台，再切回前台 → 预期：**不调用** `getFlowers`，使用缓存
3. 进入日历页，返回首页 → 预期：**调用** `getFlowers`，成功后 `isDataDirty = false`
4. 再切后台/前台 → 预期：**不调用** `getFlowers`（数据干净）
5. 种一朵花 → 预期：调用 `addFlower`，成功后 `isDataDirty = false`
6. 再切后台/前台 → 预期：**不调用** `getFlowers`（数据干净）
7. 切换月份 → 预期：调用 `getFlowers`，`isDataDirty` 重置

## 边界与待验证

- 弱网环境下 optimistic update 成功后断网，下次 onShow 是否需要额外处理（当前方案依赖 loadFlowers 成功才清脏标记）
- 若未来有其他页面修改花朵数据，需确保脏标记正确设置

## 性能收益

- 减少不必要的云函数调用（`getFlowers`）
- 减少用户等待时间（无 loading 闪烁）
- 数据未变时页面响应更快

---

## 相关经验

> 已同步到 `workflow/lessons-learned.md`
