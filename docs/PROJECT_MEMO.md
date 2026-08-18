# 项目记忆

> 由人工和审阅子智能体共同维护。每条目有日期，反映项目约定和重大决定。

## 开发环境

- **平台**：uniapp + Vue 3 + 微信云开发小程序
- **编辑器**：HBuilderX 或微信开发者工具
- **Node**：使用云函数内置运行时，无需本地 Node
- **依赖管理**：每个云函数独立 `package.json`

---

## 云函数部署

### 复制策略（重要！）

**不要用 `Copy-Item -Recurse` 整体复制** — 会多嵌套一层目录。

**正确做法**：先清空目标目录，再逐个文件复制。

```powershell
# 错误：会多嵌套一层目录
Copy-Item -Path "cloudfunctions\addFlower" -Destination "unpackage\dist\dev\mp-weixin\cloudfunctions\addFlower" -Recurse

# 正确：清空 + 逐个文件复制
Remove-Item -Path "unpackage\dist\dev\mp-weixin\cloudfunctions\addFlower" -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item -Path "cloudfunctions\addFlower\*" -Destination "unpackage\dist\dev\mp-weixin\cloudfunctions\addFlower" -Recurse -Force
```

**部署流程**：

1. 编辑 `cloudfunctions/{name}/index.js`
2. **必须同步** `cloudfunctions/{name}/package.json` 中的依赖版本
3. 用上面的 PowerShell 命令复制到 `unpackage\dist\dev\mp-weixin\cloudfunctions\{name}`
4. 在微信开发者工具中右键云函数 → "上传并部署：云端安装依赖"
5. 等部署完成（约 30-60 秒）→ 测试

---

## 云数据库约定

### 集合列表

| 集合 | 用途 | 必加索引 |
|---|---|---|
| `flowers` | 花朵数据 | `_openid`、`monthKey` |

### fields 约定

每朵花记录：

```
{
  _id: <自动>,
  _openid: <OPENID>,
  emoji: <string, 必填>,
  name: <string, 可选, "" 表示无>,
  color: <string, "#RRGGBB", 默认 "#FFB7C5">,
  date: <string "YYYY-MM-DD", 必填>,
  monthKey: <string "YYYY-MM", 必填, 用于索引>,
  x: <number, 0-300>,
  y: <number, 0-800>,
  zIndex: <number>,
  createdAt: <number timestamp>,
  updatedAt: <number timestamp>,
  deleted: <boolean, 软删除标记>  // [未来功能预留]
}
```

---

## 全局状态约定

### 全局月份同步

**所有月份相关状态都通过 `uni.getStorageSync('globalMonth')` 跨页同步**。

- 设置：`setGlobalMonth(monthKey)` in `utils/db.js`
- 读取：`getCurrentMonthKey()` in `utils/db.js`
- 跨页面访问后必须**显式重新读取**，不能用 data 缓存

### 关键工具函数

| 函数 | 位置 | 职责 |
|---|---|---|
| `getCurrentMonthKey()` | `utils/db.js` | 获取当前月份 YYYY-MM |
| `setGlobalMonth(monthKey)` | `utils/db.js` | 设置全局月份 |
| `callFunction(name, data)` | `utils/db.js` | 统一云函数调用 |
| `dateToMonthKey(date)` | `utils/db.js` | Date → YYYY-MM |

---

## 关键技术点

### 1. 时间处理

- 显示用 `YYYY-MM-DD` 或 `YYYY-MM`
- 时间戳用 `new Date(date).getTime()` 转 number（数据库查询性能更好）
- 月份切换基于 `monthKey`，不基于 Date 对象

### 2. 坐标定位

- 花朵坐标 `x` 范围：约 40-280 px（基于屏幕宽度）
- 花朵坐标 `y` 范围：约 100-500 px（基于花海区域高度）
- **必须避免完全随机碰撞**：当前实现用 random，确有重叠问题（已知 bug）

### 3. 弹窗组件

| 组件 | 控制方式 | 注意事项 |
|---|---|---|
| PlantModal | `ref.show()` / `ref.close()` | 关闭后必须重置 form data |
| FlowerPopover | `ref.show(flower, pos)` / `ref.hide()` | 位置基于点击坐标 |
| EditModal | `ref.show(flower)` / `ref.close()` | 同时承担编辑和删除 |

### 4. 状态管理（store）

**选择：完全使用 store（`store/flowers.js`）**

`store/flowers.js` 是花朵数据的单一数据源（single source of truth），采用单例 reactive 对象 + 发布订阅模式，无需 Vuex/Pinia：

```js
// 组件中使用
import storeFlower from '../../store/flowers.js'

// computed 中引用 store 状态
flowers() { return storeFlower.state.flowers },
loading() { return storeFlower.state.loading },

// onLoad 时订阅
this._unsub = storeFlower.subscribe(() => { this.$forceUpdate() })
onUnload() { if (this._unsub) this._unsub() }

// 调用 store 方法
const res = await storeFlower.addFlower({ ... })
```

**状态分类**：
- **全局数据状态**（→ store）：`flowers[]`, `loading`, `error`, `currentMonthKey`
- **本地 UI 状态**（→ `data()`）：`submitting`, `isDataDirty`

所有云函数调用集中在 `storeFlower` 对象中，组件只负责 UI 交互。

### 5. uniapp 跨端注意

- 真机调试和模拟器行为可能不同
- rpx 必须在样式中正确使用（避免和 px 混算）
- 事件传参用 `$event`，不要用闭包变量

---

## 已知技术债

> 这些是 v1 已知问题，进入 v2 之前应该清理。

- [ ] **花朵重叠**：当前 random 算法无防碰撞，需要用 Poisson disk 或 grid-based
- [ ] **z-index 静态**：当前新花 zIndex = flowers.length + 1，但删除后不复位
- [ ] **monthly 切回后重新加载慢**：未加缓存，每次 onShow 全量加载
- [ ] **状态管理 split**：未严格区分 local state 和 remote state

---

## 经验库位置

历史经验沉淀在 `workflow/lessons-learned.md`。

每次修复完成后，**主智能体会调度 reviewer 子智能体更新经验库**。
