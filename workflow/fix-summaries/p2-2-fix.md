# P2-2-fix: 日期选择器月份天数动态调整

## 问题描述
日期选择器日列始终显示 31 天，未根据选择的月份动态调整。如选择 2 月时仍显示 1-31，而实际 2 月最多 29 天（闰年）。

## 根本原因
`PlantModal.vue` 中 `dayRange` 初始化为固定 31 天的静态数组：

```javascript
dayRange: Array.from({ length: 31 }, (_, i) => i + 1)
```

## 修复方案

### 1. 新增 `getDaysInMonth` 方法
```javascript
getDaysInMonth(year, month) {
  const daysInMonth = new Date(year, month, 0).getDate()
  return Array.from({ length: daysInMonth }, (_, i) => i + 1)
}
```

### 2. 滚动时动态调整（`onTimePickerChange`）
当用户滚动年份或月份列时：
- 重新计算新月份的天数
- 更新 `dayRange`
- 若当前选中天数超出新月份范围，自动回退到最大天数

### 3. 打开时初始化正确天数（`openTimePicker`）
- 打开选择器时，先更新日范围为当前月份的正确天数
- 确保选中天数不超过该月实际天数

## 修改文件

| 文件 | 改动 |
|------|------|
| `components/PlantModal/PlantModal.vue` | 新增 computed、新增 `getDaysInMonth` 方法、修改 `onTimePickerChange` 和 `openTimePicker` |

## 验证要点
1. 选择 2 月时，日列应显示 1-28（平年）或 1-29（闰年）
2. 选择 4/6/9/11 月时，日列应显示 1-30
3. 从大月（如 1 月 31 日）切换到小月（如 2 月）时，若选中 31 日应自动回退到 28/29
4. 切换回大月时，日列应恢复显示 31 天
