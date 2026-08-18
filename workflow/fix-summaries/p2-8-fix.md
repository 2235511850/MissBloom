# P2-8 Fix: addFlower 使用 unshift 而非 push

## 问题

`store/flowers.js` 中 `addFlower` mutation 和 `addFlowerToLocal` 方法使用 `unshift`（头部插入），但 `pages/index/index.vue` 中 zIndex 是按 `flowers.length + 1` 计算的（尾追加逻辑）。

**不一致示例**：
- `addFlower` 中 `unshift` → 新花插入数组头部，数组长度 +1
- `onPlantConfirm` 中 `zIndex = this.flowers.length + 1` → 期望新花排最后

## 修复

统一改为 `push`（尾部追加），与 zIndex 计算逻辑一致。

| 位置 | 修改 |
|------|------|
| `store/flowers.js:109` | `unshift` → `push` |
| `store/flowers.js:168` | `unshift` → `push` |

## 验证

1. 种一朵花 → 花的 zIndex = 原数组长度 + 1，花出现在数组末尾 → 预期：zIndex 与数组索引一致
2. 种多朵花 → 各花 zIndex 依次递增（1, 2, 3...），删除后重排逻辑不变

## 经验

无新经验（数组操作方法选择已在"数据一致性"类别覆盖：同一字段/逻辑在不同入口应保持一致）
