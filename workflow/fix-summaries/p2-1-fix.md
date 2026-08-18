# P2-1 Fix：清理调试日志

> 修复时间：260721

## 问题

**P2 问题 #16**：`代码中存在调试日志`，多处 `console.log` 和 `console.error` 未清理。

涉及文件：
- `cloudfunctions/getFlowers/index.js` —— 输入参数调试日志、OPENID 泄漏风险、查询结果日志
- `App.vue` —— 生命周期日志、openid 输出

## 保留说明

- 云函数 catch 块 `console.error` **全部保留**（P0-3 已统一修复，脱敏后写日志供排查）
- `cloudfunctions/getFlowers/index.js` 中的 `_checkIndex` 调试分支（内含 `console.log`/`console.warn`）**保留**，因为是受控的索引诊断入口，正常调用不触发
- `cloudfunctions/getCalendarDays/index.js` 中的 `_checkIndex` 调试分支同样**保留**
- `calendar.vue` 中 catch 块的 `console.error` **保留**（业务层错误捕获）

## 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `cloudfunctions/getFlowers/index.js` | Edit | 删除入口参数日志（monthKey/date/OPENID）、where 构建日志、found count / first record 业务日志；保留 `_checkIndex` 调试分支和 catch 块日志 |
| 2 | `App.vue` | Edit | 删除 `console.log('App Launch')`、`console.log('App Show')`、`console.log('App Hide')`、`console.log('openid:', res.result.openid)`；保留 catch 块 `console.error` |

## 实现摘要

删除了业务逻辑中的临时调试日志（函数入口参数、OPENID、查询结果）和 App 生命周期日志，保留了云函数 catch 块的 `console.error`（脱敏后用于服务端排查）和受控的索引诊断分支。

## 验证步骤

1. 全局搜索 `console.log`（排除 `workflow/`、`cpp2il_out/`、`docs/`）→ 预期：仅剩云函数 `_checkIndex` 调试分支内的 `console.log`/`console.warn`
2. 全局搜索 `console.error` → 预期：仅剩云函数 catch 块和 `calendar.vue` 业务层错误捕获
3. 云函数正常调用 → 预期：日志输出干净，无业务数据泄漏

## 边界与待验证

- 云函数 `_checkIndex` 分支中的 `console.log` 是受控诊断入口，需确认正常调用不传此参数则不触发
- `App.vue` 中 `login` 云函数调用后结果未使用（删除了 `res.result.openid` 的使用），如后续有 openid 复用需求需重新引入
