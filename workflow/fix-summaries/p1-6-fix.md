# P1-6 Fix: 全局月份同步竞态风险

## 问题描述

依赖 `uni.setStorageSync('globalMonth')` 跨页面同步月份，但 storage 操作可能失败，且 calendar.vue 直接操作 storage 后 index.vue 的 store 状态未同步，导致月份不一致。

## 根因分析

1. `calendar.vue` 切换月份时调用 `setGlobalMonth()`，只更新 storage，不更新 store 的 `currentMonthKey`
2. `index.vue` onShow 时从 storage 读取月份，与 store 中旧值比较，但 store 本身未被更新
3. storage 操作理论上可能失败（低概率），但真正的问题是**多入口分散管理状态**导致的逻辑不一致

## 修复方案

在 store 中统一管理月份状态，`setCurrentMonthKey()` 同时更新 store 和 storage，确保单点数据源。

## 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `store/flowers.js` | Edit | `setCurrentMonthKey()` 同时写入 store 和 storage；初始化时从 storage 读取月份 |
| 2 | `pages/index/index.vue` | Edit | onShow 时将 storage 月份同步到 store；移除冗余的 `setGlobalMonth` import |
| 3 | `pages/calendar/calendar.vue` | Edit | 改用 `storeFlower.setCurrentMonthKey()`，移除直接调用 `setGlobalMonth` |
| 4 | `utils/db.js` | Edit | 导出 `getCurrentYYYYMM()` 供 store 初始化使用 |
| 5 | `workflow/lessons-learned.md` | Edit | 新增全局状态统一管理经验；更新项目约定 |

## 实现摘要

月份状态统一由 `storeFlower.setCurrentMonthKey()` 管理，storage 仅作持久化备份，消除跨页面状态分散导致的竞态风险。

## 验证步骤

1. 首页切换到日历页 → 点击上/下月切换月份 → 返回首页 → 预期：首页月份与日历一致
2. 首页 onShow 时若 storage 月份与 store 不一致 → 预期：store 立即同步并重新加载数据
3. 模拟 storage 读取失败 → 预期：store 初始化降级为当前年月，不崩溃

## 边界与待验证

- store 初始化时机：若 index.vue 先于其他页面加载，storage 尚未写入，会用当前年月初始化；日历页切换后回首页会正确同步
- 小程序冷启动场景：首次打开时 storage 可能为空，降级逻辑已处理
- 多实例页面栈：若同时打开多个 index 页面（罕见），store 状态共享，仍满足单点数据源设计

## 经验更新

- 已写入 `workflow/lessons-learned.md`：全局共享状态（如月份）应统一在 store 管理，storage 仅作持久化备份；避免多入口直接操作 storage 导致竞态
