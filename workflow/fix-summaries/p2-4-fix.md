# P2-4 Fix：ColorPalette 空壳组件

## 问题

`components/ColorPalette/ColorPalette.vue` 只有基础模板（一个空的 `<view></view>`），无任何功能实现，且未被任何组件引用。

## 决策

**删除空壳文件**，而非实现功能。原因：

- `PlantModal.vue` 和 `EditModal.vue` 均已内联实现颜色选择功能（各自有 `colorOptions` 数组 + `.color-list` 视图）
- `ColorPalette.vue` 是从未被导入的占位文件
- 删除比实现更简洁，避免维护重复代码

## 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `components/ColorPalette/ColorPalette.vue` | Delete | 删除空壳组件 |
| 2 | `components/ColorPalette/` 目录 | Delete | 删除空目录 |
| 3 | `docs/SETUP_STEPS.md` | Edit | 删除 4.2 ColorPalette 节，更新依赖表（移除 ColorPalette 引用，重排序号 4.2→4.7），将功能描述改为"内联实现" |
| 4 | `workflow/main-log.md` | Edit | 将 P2-13 标记为已完成 |

## 验证

- `components/ColorPalette/` 目录已不存在
- `grep -r "ColorPalette" components/` 无结果
- `docs/SETUP_STEPS.md` 中所有 ColorPalette 引用已清理，组件序号已重排

## 边界与待验证

- `workflow/提示词-v1探索阶段/agents/01-dev.md` 中仍列出 ColorPalette（过时提示词，无需维护）
- `workflow/项目问题清单.md` 中 P2-13 条目描述"涉及文件"已过时，保留原问题描述（标记为已修复）
