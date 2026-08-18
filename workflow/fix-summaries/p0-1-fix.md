# P0-1 Fix: 统一 EditModal 和 PlantModal 的 name 校验逻辑

> 修复时间：260721

## 问题

- **PlantModal**（种花弹窗）：name 改为可选，用户可不填名字种花
- **EditModal**（编辑弹窗）：强制校验 name 必填，有 `maxlength="20"` 限制

**影响**：用户在 PlantModal 种了一朵没有名字的花后，再用 EditModal 编辑时**必须填写名字**，否则保存失败，交互不一致。

## 修改文件

| 文件 | 操作 | 改动 |
|------|------|------|
| `components/EditModal/EditModal.vue` | Edit | 移除 `onSave()` 中 name 必填校验逻辑（删除了 `if (!this.form.name.trim())` 分支） |

## 改动详情

**Before**：
```javascript
onSave() {
  if (!this.form.name.trim()) {
    uni.showToast({ title: '请输入花名', icon: 'none' })
    return
  }
  this.$emit('save', {
    id: this.flowerId,
    name: this.form.name.trim(),
    color: this.form.color
  })
  this.hide()
}
```

**After**：
```javascript
onSave() {
  this.$emit('save', {
    id: this.flowerId,
    name: this.form.name.trim(),
    color: this.form.color
  })
  this.hide()
}
```

## 验证

1. 在 PlantModal 种一朵**不填名字**的花 → 保存成功
2. 点击该花弹出编辑弹窗 → **直接保存（不填名字）** → 保存成功
3. 检查云函数 `updateFlower` 对 name 无校验 → 允许空字符串写入数据库
4. 预期行为一致：两处均允许 name 为空

## 关联确认

- `cloudfunctions/addFlower/index.js`：`name` 改为可选（已有修改）
- `cloudfunctions/updateFlower/index.js`：透传 updates，无 name 校验，符合预期
- `PlantModal.vue`：第 222 行注释确认 name 可选

## 风险

无。云函数层已允许空 name，前端移除校验后行为与后端一致。
