# P0-5 修复：monthKey 计算依赖隐式格式假设

> 修复时间：260721

## 问题

`cloudfunctions/addFlower/index.js` 中 `parseDate(date)` 已校验 date 有效，但 `getMonthKey(date)` 仍用原始字符串 `"".substring(0, 7)` 生成 monthKey，未利用校验结果。

**风险场景**：
- date 为空字符串 `""` → `parseDate` 返回 null → 校验阶段已拦截（无风险）
- date 为无效格式（如 `"not-a-date"`）→ `parseDate` 返回 null → 校验阶段已拦截（无风险）
- 但若 parseDate 实现被弱化（移除 trim 检查），`"".substring(0, 7)` 会静默产生 `monthKey = ""`，导致查询失败

根本问题：**monthKey 不应依赖原始字符串提取**，应从已校验的 timestamp 推导。

## 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `cloudfunctions/addFlower/index.js` | Edit | 删除 `getMonthKey()` 函数；`monthKey` 改为从 `dateTs` 生成：`new Date(dateTs).toISOString().substring(0, 7)` |

## 改动详情

**Before**：

```javascript
function getMonthKey(dateStr) {
  return dateStr.substring(0, 7)
}

// ...

try {
  const monthKey = getMonthKey(date)  // 直接用原始字符串，无校验保证
```

**After**：

```javascript
// getMonthKey() 已删除

try {
  // 先校验 date 通过后再提取 monthKey（避免空字符串或无效格式导致 monthKey 为空/错误）
  const monthKey = new Date(dateTs).toISOString().substring(0, 7)  // 从已校验 timestamp 生成
```

## 实现摘要

删除 `getMonthKey()` 函数，将 monthKey 改为从 `parseDate()` 返回的 timestamp 生成，确保 date 在提取 monthKey 前已通过校验。

## 验证步骤

1. date 传入 `""` → `parseDate` 返回 null → 返回 `{ success: false, error: 'date 参数无效' }` → 预期：`monthKey` 永不生成
2. date 传入 `"2026-07-21"` → parseDate 返回有效 timestamp → `monthKey = "2026-07"` → 预期：正确
3. date 传入 `"2026-12-31"` → `monthKey = "2026-12"` → 预期：正确
4. date 传入 `"2026-07-21 14:30:00"` → ISO 格式统一为 `2026-07-21T06:30:00.000Z` → `monthKey = "2026-07"` → 预期：正确
5. 云函数部署后用微信开发者工具「上传并部署：云端安装依赖」

## 边界与待验证

- `"2026-13-01"` 无效月份：parseDate 中 `new Date("2026-13-01").getTime()` 返回 `NaN` → 校验拦截，无新风险
- PlantModal.vue 仍有 `date.substring(0, 7)`，但那是前端用于 UI 显示，存库走云函数，走校验后的 monthKey，**不受影响**

## 经验更新

已写入 `workflow/lessons-learned.md`：

- `[07-21]` monthKey 应从已校验的 timestamp 生成，而非信任原始字符串：`new Date(dateTs).toISOString().substring(0, 7)`，避免空字符串/非法格式导致 monthKey 为空或错误
