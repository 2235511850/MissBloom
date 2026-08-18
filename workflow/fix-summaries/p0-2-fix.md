# P0 #2 修复：完善云函数入参校验

> 修复时间：260721

## 问题

`addFlower` 只检查 `emoji` 和 `date` 存在性，`x/y/zIndex` 完全无校验。恶意用户可写入负数、极大值、非数字等脏数据破坏数据库完整性。

## 涉及文件

- `cloudfunctions/addFlower/index.js`
- `cloudfunctions/updateFlower/index.js`

---

## 修改详情

### 1. `cloudfunctions/addFlower/index.js`

| 改动 | 说明 |
|---|---|
| 新增 `parseDate()` | 支持 `YYYY-MM-DD` 和 `YYYY-MM-DD HH:mm:ss`，无效返回 `null` |
| 新增 `validateEmoji()` | 必须是字符串且非空（非数字/对象/空字符串） |
| 新增 `validateX()` | 数字，范围 0–500 |
| 新增 `validateY()` | 数字，范围 0–1200 |
| 新增 `validateZIndex()` | 正整数（`Number.isInteger` + `> 0`） |
| 必填校验改用专用函数 | 替代原来 `!emoji || !date` |
| `createdAt` 改用 `parseDate()` | 避免 `new Date('xxx').getTime()` 返回 `NaN` 时静默写入 |
| 可选字段用 `typeof` 判断默认值 | 替代 `x || 160`（0 为 falsy 不被误判） |
| `emoji` 写入前 trim | 防止前后空格emoji |
| catch 块脱敏 | 返回通用错误，真实错误写云函数日志 |
| 移除调试 `console.log` | OPENID 泄漏风险 |

### 2. `cloudfunctions/updateFlower/index.js`

| 改动 | 说明 |
|---|---|
| 新增 `validateX/Y/ZIndex` | 同 addFlower，范围一致 |
| 新增 `validateUpdates()` | 对 `updates.x/y/zIndex` 做校验 |
| 调用 `validateUpdates()` | 早于 try 块拦截非法参数 |
| catch 块脱敏 | 同上 |

---

## 校验规则汇总

| 字段 | addFlower | updateFlower | 校验规则 |
|---|---|---|---|
| `emoji` | 必填 | 不允许修改 | 非空字符串 |
| `date` | 必填 | 不允许修改 | `YYYY-MM-DD` 或 `YYYY-MM-DD HH:mm:ss`，`new Date()` 可解析 |
| `x` | 可选 | 可选 | number ∈ [0, 500] |
| `y` | 可选 | 可选 | number ∈ [0, 1200] |
| `zIndex` | 可选 | 可选 | 正整数 |
| `name` | 可选 | 可选 | 任意（空字符串表示无寄语） |

---

## 待验证

- [ ] `emoji` 传入 `123`、`{}`、`[]` 时应返回 `emoji 参数无效`
- [ ] `date` 传入 `2026-02-30` 时 `new Date()` 实际会 roll 到 3 月，校验通过（需前端约束或改用正则严格校验）
- [ ] `x = 0`、`y = 0`、`zIndex = 1` 等边界值应正常通过
- [ ] 云函数部署后需用微信开发者工具「上传并部署：云端安装依赖」
