# P1 问题 #2 修复：日历页日期点击查看花朵

> 修复时间：260721  
> 问题来源：`workflow/项目问题清单.md` P1 #8

## 问题描述

`calendar.vue` 定义了 `loadDayFlowers(date)` 方法和 `selectedDay` 状态，但日期格子的点击事件从未绑定，导致用户点击日历中的日期后无法查看当天种了哪些花。

## 根因

日历网格的 `.day-cell` 没有 `@tap` 事件绑定，`onDayTap` 方法已存在但从未被调用。

## 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `pages/calendar/calendar.vue` | Edit | 添加 `@tap="onDayTap(item)"` 绑定 + `onDayTap` 方法 + 选中态样式 |

## 关键代码

```javascript
// methods 中新增
onDayTap(item) {
  if (!item.date) return
  // 重复点击取消选中
  if (this.selectedDay === item.date) {
    this.selectedDay = null
    this.dayFlowers = []
    return
  }
  this.selectedDay = item.date
  this.loadDayFlowers(item.date)
}
```

```html
<!-- 模板中添加点击绑定和选中态类 -->
<view
  ...
  :class="{ ..., 'is-selected': selectedDay === item.date }"
  @tap="onDayTap(item)"
>
```

```css
/* 选中态样式 */
.day-cell.is-selected {
  background: #FFE4EA;
  border-radius: 50%;
}
```

## 验证步骤

1. 打开日历页 → 预期：页面正常渲染
2. 点击任意日期格子 → 预期：格子变粉选中，底部显示该日期花朵列表
3. 再次点击同一日期 → 预期：取消选中，列表隐藏
4. 切换月份 → 预期：`selectedDay` 重置，列表清空
5. 切到有花的月份点击有花日期 → 预期：显示对应 emoji

## 边界情况

- 点击空白格子（前月填充格）：忽略，无反应
- 无花日期：底部列表不显示（`v-if="selectedDayFlowers.length > 0"` 条件）
- 跨月切换后原选中状态已清空（`prevMonth`/`nextMonth` 中已处理）
