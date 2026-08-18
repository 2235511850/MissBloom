# 数据库索引配置

> 本目录存放云数据库索引配置和验证脚本。

## 必要索引

`flowers` 集合需要以下索引才能高效查询：

| 索引名 | 字段 | 类型 | 说明 |
|--------|------|------|------|
| `idx_openid_monthKey` | `_openid` + `monthKey` | 复合索引 | 用于 getFlowers 按月份查询当前用户花朵 |
| `idx_monthKey_deleted` | `monthKey` + `deleted` | 复合索引 | 用于 getCalendarDays 统计月份有花日期 |

## 配置步骤（微信开发者工具）

1. 打开微信开发者工具
2. 切换到「云开发」控制台
3. 进入「数据库」→ 选择 `flowers` 集合
4. 点击「索引管理」或「添加索引」
5. 创建复合索引：
   - 字段 `_openid`，类型 ASC
   - 字段 `monthKey`，类型 ASC
6. 部署后验证

## 验证方式

### 方式一：云开发控制台

1. 打开云开发控制台 → 数据库 → `flowers` 集合
2. 查看「索引」Tab，确认存在上述复合索引

### 方式二：性能监控

在微信开发者工具中：
1. 打开「调试器」→「Cloud」面板
2. 调用 `getFlowers` 云函数（传 monthKey）
3. 查看请求耗时，验证是否走索引

### 方式三：db.command.explain() 验证

在云函数中添加调试代码：

```javascript
const explain = await db.collection('flowers')
  .where({ _openid: OPENID, monthKey: monthKey })
  .explain()
console.log('[index check]', JSON.stringify(explain))
```

输出中 `index_used` 应为 `true` 或显示索引名。

## 索引缺失影响

如果索引未配置，`getFlowers` 和 `getCalendarDays` 按 `monthKey` 查询时会：
- 数据量 < 100 条：影响不明显
- 数据量 > 1000 条：**全表扫描**，查询时间从 <50ms 升至 >2000ms
- 随着用户花朵增多，性能持续下降
