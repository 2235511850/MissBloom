# P1-3 Fix：统一状态管理（store vs 组件 state 二选一）

**日期**：2026-07-21
**问题**：P1 #3 — `store/flowers.js` 定义了 Vuex 风格 store 但没有任何组件引用它，导致状态管理 split

---

## 现状分析

| 位置 | 原来状态管理方式 |
|------|----------------|
| `store/flowers.js` | Vuex 风格，定义但**无人使用** |
| `pages/index/index.vue` | `data()` 本地 state，直接调云函数 |
| 所有子组件（EditModal, PlantModal, FlowerPopover） | `data()` 本地 state（符合预期，UI 组件不需要全局状态） |

**结论**：选择**完全使用 store**，因为：
1. 花朵数据是跨组件共享的数据，应该由 store 统一管理
2. 云函数调用集中便于错误处理和日志
3. 避免数据不一致（如组件 A 种花后组件 B 不同步）

---

## 修改文件

| 文件 | 操作 |
|------|------|
| `store/flowers.js` | 重构 |
| `pages/index/index.vue` | 重构 |
| `docs/PROJECT_MEMO.md` | 更新约定 |

### 1. `store/flowers.js` — 重构为单例 reactive store

**关键设计**：
- 单例 `storeFlower` 对象，内部维护 `state`（flowers, loading, currentMonthKey）
- **发布订阅模式**：`subscribe(fn)` 允许组件注册更新回调，`_notify()` 派发变更
- 所有云函数调用集中于此，返回 `{success, data/error}` 结构
- 提供 `removeFlowerById()` 和 `batchUpdateFlower()` 辅助方法

```js
export const storeFlower = {
  state: { flowers: [], loading: false, currentMonthKey: ..., error: null },
  subscribe(fn) { listeners.push(fn) },
  _notify() { listeners.forEach(fn => fn()) },
  async loadFlowers(monthKey) { /* 调云函数 + 更新 state */ },
  async addFlower(flowerData) { /* 调云函数 + 更新 state */ },
  async updateFlower({ id, updates }) { /* 调云函数 + 更新 state */ },
  async batchUpdateFlower(batchUpdates) { /* 批量更新 zIndex */ },
  removeFlowerById(id) { /* 过滤 + 重排 + notify */ }
}
```

### 2. `pages/index/index.vue` — 接入 store

**改动**：
- `computed` 中通过 `storeFlower.state.xxx` 读取 flowers / loading / currentMonthKey
- `onLoad` 订阅 store 变化（`$forceUpdate()` 触发响应式更新）
- `onUnload` 取消订阅
- `onShow` 中月份切换逻辑改用 `storeFlower.state.currentMonthKey`
- 所有 CRUD 方法（种花/编辑/删除）改用 `storeFlower.addFlower/updateFlower/removeFlowerById`

**保留在 `data()` 的本地 UI 状态**：
- `submitting` — 提交操作遮罩（transient，组件内部使用）
- `isDataDirty` — 脏标记（onShow 缓存策略相关）

---

## 验证步骤

1. 打开首页 → 预期：正常加载花朵列表，月份指示器正确
2. 点击种花按钮 → 预期：弹窗正常，提交后花朵出现在花海中
3. 长按花朵 → 预期：编辑弹窗正常，保存后数据更新
4. 删除花朵 → 预期：花朵消失，zIndex 重排生效
5. 从首页进入日历页，切换月份后返回 → 预期：数据正确刷新（缓存策略仍然有效）
6. 打开微信开发者工具控制台 → 预期：无 `res.result.success` 相关报错（已统一用 `res.success`）

---

## 边界与待验证

- **store 订阅机制**：目前用 `$forceUpdate()` 触发 computed 重新求值，在 uniapp 小程序环境中可靠；如遇性能问题，可考虑改为直接赋值到组件 data（如 `_flowers: storeFlower.state.flowers`）
- **theme store**（`store/theme.js`）：目前未使用，保持现状，不在此次修复范围内
- **日历页**（`pages/calendar/calendar.vue`）：使用独立的 `data()` 状态（flowerDays, dayFlowers），符合预期（日历页只读，不与首页共享同一份花朵列表）

---

## 经验更新

写入 `workflow/lessons-learned.md`：

> [07-21] uniapp 小程序中 store 订阅推荐用 `$forceUpdate()` 触发 computed 重新求值，而非直接操作响应式 data；store 对象本身用单例模式比 Vuex/Pinia 更轻量，适合中小型小程序
