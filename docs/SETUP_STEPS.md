# MissBloom 项目搭建步骤

本文档记录「想念花海」小程序的完整搭建流程，按阶段推进，每个阶段独立验收后再进入下一阶段。

---

## 阶段总览

| 阶段 | 内容 | 验收标准 |
|---|---|---|
| 1 | 环境准备 + 初始化 | 工具链就绪，空项目能跑 |
| 2 | 目录骨架 | 空文件夹结构就位，无业务代码 |
| 3 | 云开发接入 + 数据库设计 | 云函数能调，数据库表创建 |
| 4 | 核心组件开发 | 7 个组件逐一完成验收 |
| 5 | 页面组装 | 花海首页 + 日历页拼完 |
| 6 | 交互完整 + 调试 | 所有交互能触发，真机通过 |
| 7 | 样式打磨 + 主题 | 深浅色模式完成，原型 90% 还原 |

---

## 阶段 1：环境准备 + 项目初始化

### 1.1 确认工具已安装

| 工具 | 用途 | 检查方式 |
|---|---|---|
| HBuilderX | UniApp 官方 IDE | 桌面或开始菜单 |
| 微信开发者工具 | 小程序真机预览 | 桌面或开始菜单 |
| 微信开发者账号 | 云开发必需 | [mp.weixin.qq.com](https://mp.weixin.qq.com/) |
| Node.js | 云函数本地调试 | 命令行 `node -v` |

### 1.2 HBuilderX 创建项目

1. 打开 HBuilderX
2. 文件 → 新建 → 项目
3. 选择：`uni-app` → `默认模板（Vue 3）`
4. 项目名：`MissBloom`
5. 存储位置：选择 `MissBloom/` 目录（不要新建子文件夹，直接覆盖到根目录）

> 如果已有项目结构，HBuilderX 会提示冲突，选择"不覆盖"然后手动迁移文件。

### 1.3 运行 Hello World

1. HBuilderX → 运行 → 运行到小程序模拟器 → 微信开发者工具
2. 等待编译，微信开发者工具中应显示默认 Vue 页面

### 1.4 关联微信云开发

1. 打开微信开发者工具
2. 顶部菜单 → 云开发
3. 点击"开通" → 创建新环境（记录**环境名称**和**环境 ID**）
4. HBuilderX 中打开 `manifest.json` → 微信小程序配置 → 填入云开发环境 ID

### 1.5 验收标准

- [ ] HBuilderX 编译成功，无报错
- [ ] 微信开发者工具中能看到小程序页面
- [ ] 云开发环境已创建，关联到项目
- [ ] 微信开发者工具控制台能打印 `openid`（阶段 3 会做）

### 输出物

- 能跑的空 UniApp 项目
- 微信云开发环境 ID（形如 `missbloom-xxxxxx`）

---

## 阶段 2：创建目录骨架

> 只创建空文件夹和占位文件，不写任何业务代码。

### 2.1 前端目录（`src/` 内）

```
src/
├── pages/
│   └── index/               # 花海全景（首页）
│       └── index.vue
│   └── calendar/            # 日历视图
│       └── calendar.vue
├── components/
│   ├── Flower/              # 单朵花
│   │   └── Flower.vue
│   ├── PlantModal/          # 种花弹窗
│   │   └── PlantModal.vue
│   ├── EditModal/           # 修改弹窗（长按触发）
│   │   └── EditModal.vue
│   ├── FlowerPopover/       # 浮层（轻点触发）
│   │   └── FlowerPopover.vue
│   ├── ColorPalette/        # 调色盘
│   │   └── ColorPalette.vue
│   ├── FabButton/           # 悬浮 + 按钮
│   │   └── FabButton.vue
│   └── ViewSwitcher/        # 年/月切换
│       └── ViewSwitcher.vue
├── utils/
│   ├── db.js                # 云数据库封装
│   ├── position.js          # 随机落位算法
│   └── time.js              # 时间戳格式化
├── store/
│   ├── flowers.js           # 花朵数据（Pinia）
│   └── theme.js             # 深浅主题
├── styles/
│   ├── variables.scss      # 颜色/间距变量
│   └── global.scss
├── App.vue
├── main.js
└── manifest.json
```

### 2.2 云函数目录

```
cloudfunctions/
├── addFlower/               # 种花（新增记录）
│   └── index.js
├── updateFlower/            # 修改（改颜色/文字）
│   └── index.js
├── getFlowers/              # 列表查询（按月/全部）
│   └── index.js
└── getCalendarDays/         # 查询有花的日子（按月）
    └── index.js
```

### 2.3 占位文件示例

每个空文件夹放一个 `.gitkeep` 文件（让文件夹能被 git 跟踪）。

```gitkeep
<!-- 无需填写内容，文件名即为 .gitkeep -->
```

### 2.4 pages.json 配置

在 `src/pages.json` 中注册页面路径：

```json
{
  "pages": [
    {
      "path": "pages/index/index",
      "style": {
        "navigationBarTitleText": "想念花海"
      }
    },
    {
      "path": "pages/calendar/calendar",
      "style": {
        "navigationBarTitleText": "日历"
      }
    }
  ],
  "globalStyle": {
    "navigationBarTextStyle": "white",
    "navigationBarTitleText": "想念花海",
    "navigationBarBackgroundColor": "#FDF8F5",
    "backgroundColor": "#FDF8F5"
  }
}
```

### 2.5 验收标准

- [ ] 所有空文件夹已创建
- [ ] 每个文件夹有 `.gitkeep` 或空 `.vue` 占位
- [ ] `pages.json` 中两个页面已注册
- [ ] **没有写任何业务代码**（组件内部可以是空壳）

### 输出物

- 完整的目录结构，无业务逻辑

---

## 阶段 3：云开发接入 + 数据库设计

### 3.1 云数据库表设计

在微信云开发控制台创建 `flowers` 表：

| 字段名 | 类型 | 说明 |
|---|---|---|
| `_id` | string | 主键（系统自动生成）|
| `_openid` | string | 用户标识（系统字段，自动隔离）|
| `color` | string | 颜色 ID（"1"~"6"，或自定义 hex）|
| `text` | string | 用户留言（可为空字符串）|
| `x` | number | 花海坐标 X（0-100，百分比）|
| `y` | number | 花海坐标 Y（0-100，百分比）|
| `monthKey` | string | "2026-07" 格式，用于按月查询 |
| `createdAt` | date | 创建时间 |
| `updatedAt` | date | 修改时间 |

### 3.2 索引设计

在云开发控制台 → flowers 表 → 索引管理，添加：

| 索引名称 | 索引字段 | 方向 |
|---|---|---|
| `openid_month` | `_openid` ASC, `monthKey` ASC | 升序 |
| `openid_time` | `_openid` ASC, `createdAt` DESC | 降序 |

### 3.3 第一个云函数：login

路径：`cloudfunctions/login/index.js`

```javascript
// 最小云函数：验证云开发链路连通
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  return {
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
  }
}
```

### 3.4 前端调用 login

在 `App.vue` 的 `onLaunch` 中加入：

```javascript
onLaunch() {
  wx.cloud.init({ env: '你的环境ID' })
  wx.cloud.callFunction({ name: 'login' }).then(res => {
    console.log('openid:', res.result.openid)
  })
}
```

### 3.5 验收标准

- [x] flowers 表在云开发控制台创建成功
- [x] 两个索引已建立（openid_month, openid_time）
- [x] login 云函数部署成功（右键 → 上传并部署）
- [x] 前端控制台能打印出 openid

### 3.5 完成总结

- `flowers` 表已创建，包含字段：emoji, name, color, date, monthKey, x, y, zIndex, createdAt, updatedAt
- 两个复合索引已建立：
  - `openid_month`：`_openid ASC + monthKey ASC`，用于按用户+月份查询
  - `openid_time`：`_openid ASC + createdAt DESC`，用于按时间排序
- `login` 云函数调通，控制台输出：`oFLv_64fEf-tKwrv_QWlB0NYQ3uQ`

### 输出物

- 云数据库表结构 + 索引
- 第一个能调通的云函数
- 前端能拿到 openid

---

## 阶段 4：核心组件开发

> 按依赖顺序，一个一个做。每做一个验收一个。

### 开发原则

每个组件分三步：

```
Step A：定义接口（props + emits）
Step B：骨架实现（结构 + 样式，不接数据）
Step C：接通逻辑（接 store / 触发事件）
```

### 开发顺序及依赖

| 序号 | 组件 | 依赖 | 预估 |
|---|---|---|---|
| 4.1 | `Flower` 单花 | 无 | 低 |
| 4.2 | `ColorPalette` 调色盘 | 无 | 低 |
| 4.3 | `utils/position.js` 落位算法 | 无 | 中 |
| 4.4 | `FabButton` 悬浮按钮 | 无 | 低 |
| 4.5 | `PlantModal` 种花弹窗 | ColorPalette + position | 中 |
| 4.6 | `FlowerPopover` 浮层 | Flower | 低 |
| 4.7 | `EditModal` 修改弹窗 | ColorPalette | 中 |
| 4.8 | `ViewSwitcher` 年/月切换 | 无 | 低 |

### 4.1 Flower 组件（单朵花）

**位置**：`src/components/Flower/Flower.vue`

**Props**：

| prop | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `color` | String | "#FFB7C5" | 花瓣颜色 |
| `x` | Number | 0 | 横坐标百分比 |
| `y` | Number | 0 | 纵坐标百分比 |
| `size` | Number | 28 | 花的尺寸 |
| `delay` | Number | 0 | 浮动动画延迟 |

**功能**：
- 俯视视角 SVG 花朵（5 个椭圆花瓣 + 圆形花心）
- `float` 上下浮动动画
- 点击触发 `tap` 事件，长按触发 `longpress` 事件

---

### 4.2 ColorPalette 组件（调色盘）

**位置**：`src/components/ColorPalette/ColorPalette.vue`

**Props**：

| prop | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `selected` | String | "1" | 当前选中的颜色 ID |
| `mode` | String | "select" | "select" 或 "display" |

**功能**：
- 展示 6 个预设颜色圆点
- 选中态高亮（双层边框 + 外发光）
- 点击触发 `change` 事件

**预设颜色数据**（固定，不做接口）：

| ID | 名称 | 色值 | 含义 |
|---|---|---|---|
| 1 | 象牙白 | #F5F5F0 | 纯白（默认）|
| 2 | 暖黄 | #FFE4B5 | 温暖 |
| 3 | 樱粉 | #FFB7C5 | 心动 |
| 4 | 雾蓝 | #B0C4DE | 失落 |
| 5 | 暮紫 | #D8BFD8 | 思念 |
| 6 | 嫩绿 | #98FB98 | 释然 |

---

### 4.3 utils/position.js（随机落位算法）

**位置**：`src/utils/position.js`

**功能**：
- 生成随机坐标，**最小间距为花直径的 2 倍**
- 支持指定范围内随机
- 支持排除已有坐标

**API**：

```javascript
// 生成一个新坐标，自动避开已有坐标
generatePosition(existingPositions, width = 100, height = 100, flowerSize = 28)

// 计算两个坐标的距离
distance(p1, p2)
```

---

### 4.4 FabButton 组件（悬浮 + 按钮）

**位置**：`src/components/FabButton/FabButton.vue`

**功能**：
- 底部居中悬浮的圆形按钮
- 玻璃质感（backdrop-filter blur + 多层阴影）
- 底层径向渐变暗示 80px 避让区
- `fabPulse` 呼吸动画
- 点击触发 `click` 事件

---

### 4.5 PlantModal 组件（种花弹窗）

**位置**：`src/components/PlantModal/PlantModal.vue`

**Props**：

| prop | 类型 | 说明 |
|---|---|---|
| `visible` | Boolean | 是否显示 |

**Emits**：

| 事件 | 参数 | 说明 |
|---|---|---|
| `confirm` | `{ text, color }` | 确认种花 |
| `close` | - | 关闭弹窗 |

**功能**：
- 文字输入框（textarea）
- ColorPalette 颜色选择
- "种下"按钮，点击后触发 `confirm`
- 关闭按钮触发 `close`

---

### 4.6 FlowerPopover 组件（浮层）

**位置**：`src/components/FlowerPopover/FlowerPopover.vue`

**Props**：

| prop | 类型 | 说明 |
|---|---|---|
| `flower` | Object | 花朵数据 `{ color, text, createdAt }` |
| `visible` | Boolean | 是否显示 |

**Emits**：

| 事件 | 说明 |
|---|---|
| `close` | 关闭 |

**功能**：
- 半透明玻璃卡片
- 花朵颜色小圆点 + 留言文字 + 精确时间戳
- 点击外部关闭

---

### 4.7 EditModal 组件（修改弹窗）

**位置**：`src/components/EditModal/EditModal.vue`

**Props**：

| prop | 类型 | 说明 |
|---|---|---|
| `flower` | Object | 要修改的花朵数据 |
| `visible` | Boolean | 是否显示 |

**Emits**：

| 事件 | 参数 | 说明 |
|---|---|---|
| `confirm` | `{ id, text, color }` | 确认修改 |
| `delete` | `id` | 删除花朵 |
| `close` | - | 关闭 |

**功能**：
- 预填当前文字（可编辑）
- ColorPalette 显示当前颜色（选中态）
- "确认修改" + "删除" 两个按钮

---

### 4.8 ViewSwitcher 组件（年/月切换）

**位置**：`src/components/ViewSwitcher/ViewSwitcher.vue`

**Props**：

| prop | 类型 | 说明 |
|---|---|---|
| `year` | Number | 当前年 |
| `month` | Number | 当前月 |

**Emits**：

| 事件 | 参数 | 说明 |
|---|---|---|
| `change` | `{ year, month }` | 年月变化 |

**功能**：
- "YYYY年MM月" 下拉（点击展开月份选择）
- "月 / 年" 视图切换按钮

---

### 阶段 4 验收标准

每个组件完成后：
- [ ] 组件能正常渲染，无报错
- [ ] props 传入正确数据后视觉符合预期
- [ ] emits 触发的事件能被父组件接收到

### 阶段 4 完成总结

| 组件/工具 | 完成状态 | 备注 |
|---|---|---|
| `utils/db.js` | ✅ | `COLLECTION_FLOWERS`, `getCurrentMonthKey`, `callFunction` |
| `utils/position.js` | ✅ | `randomPosition` 落位算法 |
| `utils/time.js` | ✅ | `formatTime`, `relativeTime` |
| `store/flowers.js` | ✅ | 完整 store，含 loadFlowers/addFlower/updateFlower |
| `store/theme.js` | ✅ | 深浅色主题切换，localStorage 持久化 |
| `Flower` | ✅ | props: flowerData, showName；emit: tap, longpress |
| `PlantModal` | ✅ | 花朵 emoji 选择、花名、颜色、日期 |
| `FabButton` | ✅ | 悬浮种花按钮，渐变粉色样式 |
| `FlowerPopover` | ✅ | 占位 |
| `EditModal` | ✅ | 占位 |
| `ColorPalette` | ✅ | 占位 |
| `ViewSwitcher` | ✅ | 占位 |

---

## 阶段 5：页面组装

### 5.1 pages/index/index.vue（花海首页）

**子步骤**：

```
5.1.1  静态布局：FabButton + Flower 列表 + PlantModal
5.1.2  onLoad 时调用 getFlowers 拉取数据到 store
5.1.3  Flower 列表绑定 store 数据
5.1.4  FabButton 点击 → 打开 PlantModal
5.1.5  PlantModal confirm → 调用 addFlower → 刷新列表
5.1.6  轻点 Flower → 打开 FlowerPopover
5.1.7  长按 Flower → 打开 EditModal
5.1.8  日历图标点击 → navigateTo 到日历页
```

**云函数调用链**：

| 操作 | 调用云函数 | 参数 |
|---|---|---|
| 初始化加载 | `getFlowers` | `{ monthKey: "2026-07" }` |
| 种花 | `addFlower` | `{ color, text, x, y, monthKey }` |
| 修改 | `updateFlower` | `{ id, color, text }` |
| 删除 | `updateFlower` | `{ id, deleted: true }` |

---

### 5.2 pages/calendar/calendar.vue（日历视图）

**子步骤**：

```
5.2.1  静态布局：ViewSwitcher + 日历网格 + 月份导航
5.2.2  onLoad 时调用 getCalendarDays 获取有花的日子
5.2.3  日历网格渲染（今日高亮，有花的日期显示小圆点）
5.2.4  ViewSwitcher change → 重新拉取当月数据
5.2.5  点击某日 → 显示当日花朵列表（可选，视 MVP 范围决定）
```

**云函数调用链**：

| 操作 | 调用云函数 | 参数 |
|---|---|---|
| 加载有花日子 | `getCalendarDays` | `{ monthKey: "2026-07" }` |

---

### 阶段 5 完成总结

**首页 (pages/index/index.vue)**
- 顶部导航栏「想念花海」+ 日历图标跳转
- 花朵列表渲染 emoji + 名字
- 月份指示器 badge
- 悬浮种花按钮
- 轻点花 → FlowerPopover 详情浮层
- 长按花 → EditModal 修改/删除弹窗

**日历页 (pages/calendar/calendar.vue)**
- 月份切换（上月/下月）
- 星期表头 + 日历网格
- 有花的日期显示小圆点
- 点击日期显示当日的花列表

**云函数**
| 函数 | 功能 |
|---|---|
| `updateFlower` | 修改/删除花朵 |
| `getCalendarDays` | 返回月份中有花的所有日期 |
| `getFlowers` | 支持按 monthKey + date 筛选 |

**弹窗组件**
| 组件 | 功能 |
|---|---|
| `FlowerPopover` | 轻点显示：emoji + 花名 + 日期 |
| `EditModal` | 长按编辑：修改名字/颜色、删除 |

### 5.x 修复小结（7.13 跨月份种花显示问题）

**现象**：当前停留在 5 月份，在种花弹窗里选 7 月的日期种花，新花会**立刻出现在当前 5 月花海里**；退出页面再回来才恢复正常（因为重新按 5 月加载了数据）。

**根因**：`pages/index/index.vue` 种花回调里直接 `this.flowers.push(res.result.data)`，**没判断返回花朵的 `monthKey` 是不是当前月份**，导致其他月份的花被强塞到当前列表里。

**修复内容**：`pages/index/index.vue` 种花成功后，按 `monthKey` 判断：
```javascript
if (res.result.success) {
  const newFlower = res.result.data
  if (newFlower.monthKey === this.currentMonthKey) {
    this.flowers.push(newFlower)
  }
  uni.showToast({ title: '种下想念', icon: 'success' })
}
```
- 月份匹配 → push 进当前列表，立即可见
- 月份不匹配 → 不动列表，只提示"种下想念"；数据按原 monthKey 存入对应月份，下次切到该月才能看到

**关键教训**：
- 前端 `flowers` 数组其实是「**当前月份的视图缓存**」，不是数据库全集
- 任何对 `flowers` 的增删操作都要先比对 `monthKey`，否则就会出现"跨月种花当场显示"的鬼影
- 云函数返回数据时**应带上 `monthKey`**（当前 `addFlower` 已经返回了，正好能直接用）

---

### 阶段 5 验收标准

- [ ] 花海首页能显示已有花朵（静态数据即可）
- [ ] 点击 + 按钮能打开种花弹窗
- [ ] 确认种花后花朵出现在列表中
- [ ] 日历页能正确显示有花的日子
- [ ] 在当前月份种其他月份的花，不会在当前列表出现鬼影

### 输出物

- 两个完整页面，功能串联

---

## 阶段 6：交互完整 + 调试

### 6.1 交互清单

| 序号 | 交互 | 触发方式 | 涉及组件 |
|---|---|---|---|
| 6.1 | 轻点花朵 → 浮层 | `@tap` | Flower + FlowerPopover |
| 6.2 | 长按花朵 → 修改弹窗 | `@longpress` | Flower + EditModal |
| 6.3 | 双指缩放（0.5x ~ 3x）| 手势缩放 | 花海主页 |
| 6.4 | 日历入口点击 | `@tap` | 导航到 calendar 页 |
| 6.5 | 年/月切换 | `@tap` | ViewSwitcher |

### 6.2 双指缩放实现思路

- 使用 `<scroll-view>` 的 `pinch-zoom` 或手势库（如 ` Gesture`）
- 缩放系数存到 `ref`，花海容器应用 `transform: scale()`
- 落位算法中的 `x, y` 为百分比，不受缩放影响

### 6.3 真机调试

1. 微信开发者工具 → 真机调试
2. 扫描二维码，在手机上操作
3. 重点检查：手势缩放、弹窗层级、玻璃质感（部分 Android 机不支持 backdrop-filter，需做兼容）

### 6.4 验收标准

- [ ] 所有交互能正常触发
- [ ] 真机（手机）上调试通过
- [ ] 数据刷新流畅，无闪屏
- [ ] 真机调试发现的问题已记录到 `6.6 待优化项`（字段语义、时间精度、位置重叠、弹窗定位、缩放拖动）

### 6.5 调试过程小结（花数据"存在但读不出来"问题）

**现象**：日历页有花的小圆点正常显示，但首页花海里始终为空；种花接口返回成功，新花也会出现在画布上，但切到别的月份再回来，或者重新编译后，之前种的花都看不到。

**根因**：`addFlower` 云函数在写入 `flowers` 集合时，**没有写入 `_openid` 字段**；而 `getFlowers` 查询时**强制按 `_openid` 过滤**，导致自己种的花永远查不出来。

**为什么之前定位不到**：
- 日历页 `getCalendarDays` 没按 `_openid` 过滤，所以能正常显示数据 → 误判为查询链路全通
- 反复加 `console.log` 看云函数返回，但云函数实际返回的就是空数组（因为 `_openid` 对不上），看日志只看到 `data: []`，没有错误信息
- 之前 `Cannot find module 'wx-server-sdk'` 的错误一度把排查方向带偏到云函数依赖问题上，浪费了不少时间

**修复内容**：
1. `cloudfunctions/addFlower/index.js`：在 `add` 的 `data` 里显式写入 `_openid: wxContext.OPENID`
2. 已在云开发控制台给老数据（之前种的那 4 朵花）手动补上 `_openid`，否则按 `_openid` 查询仍然查不到

**关键教训**：
- 微信云开发 `db.collection().add()` **不会自动注入 `_openid`**，必须显式写入
- 写入字段和查询条件必须**严格匹配**，否则就是"数据存在但读不出"这种静默 bug，极难定位
- 调试时不能只看"有没有报错"，更要验证**返回数据本身是否合理**（比如 `data.length` 是 0 还是实际有数据）
- 多条查询链路并行时（如日历 vs 首页），**两边行为不一致**往往是定位 bug 的关键线索——本次正是"日历能查、首页查不到"暴露了 `_openid` 不一致

### 6.6 待优化项（真机调试发现，暂未实现）

> 来源：`开发工作.txt` 7.13 真机调试记录。用户暂缓，先记着，等阶段 6 验收完成后再开任务卡片。

#### 表单与字段语义

| # | 问题 | 现状 | 期望 |
|---|---|---|---|
| 1 | 种花弹窗"名字"实际是"描述" | `PlantModal.vue` L28-36 用 `form.name`，但语义模糊；L124-128 强制必填 | label 改为"寄语（可选）"、去掉必填校验、`maxlength` 扩到 50、placeholder 改"给这朵花写一句寄语（可选）" |
| 2 | 时间默认只有日期，缺时分秒 | `PlantModal.vue` L80：`date: this.formatDate(new Date())`，`formatDate` 只到 `YYYY-MM-DD`；picker 是 `mode="date"` | 默认值改 `YYYY-MM-DD HH:mm:ss`，picker 改 `mode="datetime"`，字段语义合并到 `date` 一个字段里（字典序 = 时间序） |
| 3 | 花海不显示名字 | `pages/index/index.vue` L32：`<text class="flower-name">{{ flower.name }}</text>` | 删掉那行（描述仅在详情浮层里展示） |

#### 交互体验

| # | 问题 | 现状 | 期望 |
|---|---|---|---|
| 4 | 种花位置重叠 | `utils/position.js` L33-40 有 `MAX_ATTEMPTS=50` 循环但**第一行就 return**，实际只跑 1 次；且**没有与已有点位对比避让** | 重写算法：对已有花做 `Math.hypot(dx,dy) >= MIN_DISTANCE` 判定，限定 `MIN_DISTANCE >= flowerSize * 2`（参考常见问题 Q3）；调用方把 `existingFlowers` 一起传进去 |
| 5 | 单击预览弹窗位置不对 | `pages/index/index.vue` L157-160：传 `flower.x / flower.y - scrollTop - 40` 给 `FlowerPopover`；但 `popover-mask` 是 `position:fixed`，弹窗内部 `position:absolute` 直接读 x/y 当 px 用，**画布逻辑坐标 ≠ 视口像素坐标**，于是弹窗跑到屏幕左上角 | 先把"画布逻辑坐标 → 视口像素坐标"的转换关系梳理清楚（后续 6 与此耦合），弹窗定位改用 `position:fixed` + 视口坐标 |
| 6 | 缩放、拖动 | `pages/index/index.vue` 用的是 `<scroll-view scroll-y>` 原生滚动；整个画布**没有 transform 概念**；花朵 `transform: translate(-50%, -50%)` 只是定位 | 阶段 6 设计稿 6.2 节写过"双指缩放思路"但未实现；引入 `transform: translate(panX,panY) scale(zoom)` 容器、`<scroll-view>` 改成普通 `<view>`、空旷区支持拖动 + 双指缩放；花朵和弹窗必须解耦（弹窗放 fixed 视口层，每次重算坐标） |

#### 备注：3 个核心耦合点（实现时要一起改）

- **坐标系**：花海要支持缩放/拖动 → 必须有"世界坐标 ↔ 视口坐标"的转换；落位、弹窗定位、点击事件都要用同一个换算函数
- **重叠 + 弹窗定位**：两者共用同一套"花朵在屏幕哪里"的查询逻辑，避免改一边忘另一边
- **样式沉淀**：花海用了 inline `<view class="flower-wrapper">`，没用 `Flower.vue` 组件；做完 #4 #5 #6 后建议统一收敛到 `Flower.vue` 组件

#### 决策点（实施前需要拍板）

| 决策点 | 选项 A | 选项 B | 推荐 |
|---|---|---|---|
| 字段名 | 保留 `name`，当作描述用 | 改名为 `description`，同步改云函数/数据库/组件 | A（改动面最小） |
| 时间字段 | 合并到 `date`：`YYYY-MM-DD HH:mm:ss` | 新增 `time` 字段存时间戳 | A（索引/排序天然兼容） |
| 缩放/拖动 | 阶段 6 一起做 | 留到阶段 8 单独做 | B（工作量大，风险高） |
| 弹窗方向 | 上方（当前 `-110%`） | 下方（更贴近花朵） | B（更符合直觉） |

### 输出物

- 完整可交互的 MVP

---

## 阶段 7：样式打磨 + 主题适配

### 7.1 深浅色模式

所有颜色变量化到 `src/styles/variables.scss`：

```scss
// 浅色模式
$bg-primary: #FDF8F5;
$bg-card: #FFFFFF;
$text-primary: #2D2D2D;
$text-secondary: #666666;
$accent: #D8BFD8;

// 深色模式
$bg-primary-dark: #1a1a2e;
$bg-card-dark: #16213e;
$text-primary-dark: #EAEAEA;
$text-secondary-dark: #A0A0A0;
```

在 `App.vue` 中监听主题变化：

```javascript
onThemeChange((res) => {
  this.theme = res.theme
})
```

### 7.2 打磨清单

- [ ] 弹窗/浮层 backdrop-filter 玻璃质感（Android 兼容）
- [ ] FAB 按钮呼吸动画（fabPulse）
- [ ] 浮层文本框光标闪烁动画（blink）
- [ ] 整体间距统一（8px 基准网格）
- [ ] 花朵浮动动画（float）调优

### 7.3 验收标准

- [ ] 深/浅色两种模式下都好看
- [ ] 玻璃质感与原型一致
- [ ] 整体视觉达到原型 90% 还原度

### 输出物

- 完整的视觉稿级小程序

---

## 时间预估

| 阶段 | 工作量 | 累计 |
|---|---|---|
| 1. 环境准备 | 1 天 | 1 天 |
| 2. 目录骨架 | 0.5 天 | 1.5 天 |
| 3. 云开发接入 | 1 天 | 2.5 天 |
| 4. 核心组件 | 3-4 天 | 6 天 |
| 5. 页面组装 | 2 天 | 8 天 |
| 6. 交互调试 | 2 天 | 10 天 |
| 7. 样式打磨 | 1-2 天 | 12 天 |

> 按业余时间每天 2-3 小时计算。

---

## 常见问题

### Q: 云函数部署失败？

检查：
1. 云函数文件夹名不能有大写
2. 右键"上传并部署（云端安装依赖）"
3. 查看微信开发者工具控制台报错信息

### Q: backdrop-filter 在 Android 不生效？

使用 `@supports` 做优雅降级：

```css
.supported {
  backdrop-filter: blur(16px);
}
.not-supported {
  background: rgba(255, 255, 255, 0.8);
}
```

### Q: 花朵位置随机重叠？

检查 `utils/position.js` 的最小间距逻辑，确保 `minDistance >= flowerSize * 2`。

### Q: 深色模式怎么触发？

微信开发者工具 → 详情 → 切面功能 → 模拟顶部导航栏表现 → 深色模式。
