# P0 问题 #4 修复：验证数据库索引（_openid + monthKey）

## 问题描述

`PROJECT_MEMO.md` 明确要求 `flowers` 集合需要 `_openid` + `monthKey` 复合索引，但无代码验证索引是否正确配置。`getFlowers` 和 `getCalendarDays` 云函数均依赖此索引查询，数据量大时缺失索引会触发全表扫描。

## 修复内容

### 1. 创建索引配置文档

新建 `database/index-config.md`，包含：
- 必要索引列表（`_openid + monthKey`、`monthKey + deleted`）
- 微信开发者工具配置步骤
- 三种验证方式（控制台、性能监控、explain）
- 索引缺失的性能影响说明

### 2. 添加索引验证诊断

在两个云函数中添加 `_checkIndex` 调试参数：

- `cloudfunctions/getFlowers/index.js`：传入 `_checkIndex=true` 时调用 `db.collection('flowers').where({...}).explain()` 输出索引使用情况
- `cloudfunctions/getCalendarDays/index.js`：同上

> 注意：微信云数据库的索引必须通过云开发控制台手动配置，无法通过代码部署。添加 explain 诊断是为了在调试时验证索引是否生效。

## 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `database/index-config.md` | 新建 | 索引配置文档 |
| 2 | `cloudfunctions/getFlowers/index.js` | Edit | 添加 `_checkIndex` 诊断 |
| 3 | `cloudfunctions/getCalendarDays/index.js` | Edit | 添加 `_checkIndex` 诊断 |

## 验证步骤

1. **配置索引**（微信开发者工具）：
   - 云开发控制台 → 数据库 → `flowers` 集合 → 索引管理
   - 创建复合索引：`_openid` (ASC) + `monthKey` (ASC)

2. **诊断验证**（云函数日志）：
   - 调用 `getFlowers` 时传 `{ monthKey: "2026-07", _checkIndex: true }`
   - 查看云函数日志中 `index explain` 输出，确认 `index_used` 不为全表扫描

3. **性能验证**：
   - 云开发控制台 → 性能监控，查看查询耗时
   - 正常应 < 50ms

## 部署注意事项

1. 修改 `getFlowers/index.js` 后需同步复制到 `unpackage\dist\dev\mp-weixin\cloudfunctions\getFlowers`
2. 微信开发者工具右键云函数 → "上传并部署：云端安装依赖"

## 后续建议

- 在项目 README 中添加「数据库索引配置」检查清单
- 考虑在 CI/CD 流程中添加索引配置状态检查
