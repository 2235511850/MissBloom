# P2-6 Fix: Flower.vue 组件未被使用

## 问题来源

`workflow/项目问题清单.md` 第三批次 P2 问题 #6

## 问题描述

`components/Flower/Flower.vue` 定义了完整组件，但 `pages/index/index.vue` 没有引入，直接在模板中写花海逻辑（`.flower-wrapper` + `.flower-emoji`）。

## 分析

对比 `Flower.vue` 与 `index.vue` 的花海实现，发现两套设计不兼容：

| 维度 | Flower.vue | index.vue |
|------|-------------|-----------|
| 渲染方式 | `<image :src="emoji">`（期望路径） | `<text>{{ emoji }}</text>`（直接渲染 emoji 字符） |
| 事件参数 | emit 整个 flowerData 对象 | 直接使用 flower 对象 |
| 功能 | 基础展示 | 详情浮层、长按编辑、loading 遮罩 |

`index.vue` 的实现更完整，已处理 tap/longpress/loading 等交互，且 emoji 直接作为文字渲染是最简方式。

**决策**：删除 `Flower.vue` 空壳组件，保留 `index.vue` 的内联实现。

## 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `components/Flower/Flower.vue` | Delete | 整文件删除（不再使用） |

## 实现摘要

分析 `Flower.vue` 与 `index.vue` 的设计差异后，删除未使用的 Flower 组件。

## 验证步骤

1. 启动小程序开发模式，访问首页花海页面 → 预期：花朵正常显示、点击显示浮层、长按显示编辑弹窗
2. 种下一朵新花 → 预期：新花出现在随机位置，无重叠
3. 编辑/删除花朵 → 预期：状态正确更新，zIndex 重排正确

## 边界与待验证

- 无

## 经验更新

无新经验（本轮仅做代码清理，未涉及新设计决策）
