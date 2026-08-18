# P0-3 Fix：脱敏云函数错误信息，不暴露内部实现

> 修复时间：260721  
> 修复人：AI 子智能体  
> 优先级：P0 🔴 严重

---

## 问题描述

所有云函数 `catch` 块直接 `return { success: false, error: e.message }`，将 JavaScript 运行时错误（如 `ReferenceError: OPENID is not defined`、`TypeError: Cannot read property '_id' of undefined`）直接暴露给前端，可能泄露代码结构和内部实现细节。

---

## 修复方案

**统一原则**：catch 块做两件事：
1. 将真实错误写入云函数日志（`console.error`），供开发者排查
2. 对外返回脱敏通用文案，不暴露任何技术细节

**统一错误文案**：`"服务暂时不可用，请稍后重试"`

---

## 修改文件

| # | 文件 | 操作 | 关键改动 |
|---|------|------|----------|
| 1 | `cloudfunctions/addFlower/index.js` | Edit | catch 中添加 `console.error` 并返回脱敏文案 |
| 2 | `cloudfunctions/updateFlower/index.js` | Edit | 同上 |
| 3 | `cloudfunctions/getFlowers/index.js` | Edit | 同上 |
| 4 | `cloudfunctions/getCalendarDays/index.js` | Edit | 同上 |

---

## 修复详情

### addFlower/index.js

```js
// 修复前
} catch (e) {
  return { success: false, error: e.message }
}

// 修复后
} catch (e) {
  console.error('[addFlower] 内部错误:', e.message)
  return { success: false, error: '服务暂时不可用，请稍后重试' }
}
```

### updateFlower/index.js

```js
// 修复前
} catch (e) {
  return { success: false, error: e.message }
}

// 修复后
} catch (e) {
  console.error('[updateFlower] 内部错误:', e.message)
  return { success: false, error: '服务暂时不可用，请稍后重试' }
}
```

### getFlowers/index.js

```js
// 修复前
} catch (e) {
  return { success: false, error: e.message }
}

// 修复后
} catch (e) {
  console.error('[getFlowers] 内部错误:', e.message)
  return { success: false, error: '服务暂时不可用，请稍后重试' }
}
```

### getCalendarDays/index.js

```js
// 修复前
} catch (e) {
  return { success: false, error: e.message }
}

// 修复后
} catch (e) {
  console.error('[getCalendarDays] 内部错误:', e.message)
  return { success: false, error: '服务暂时不可用，请稍后重试' }
}
```

---

## 验证步骤

1. 在云函数中人为抛出一个 `ReferenceError`（如访问未定义变量） → 预期：微信开发者工具云开发控制台日志中可见真实错误，控制台返回通用文案
2. 在 `addFlower` 中故意传入格式错误的参数触发数据库写入失败 → 预期：前端收到 `"服务暂时不可用，请稍后重试"`，日志中有详细错误
3. 正常流程调用各云函数 → 预期：不受影响，成功返回正常数据

---

## 边界与待验证

- 前端调用方目前是否有逻辑依赖 `error` 字段内容做分支判断？如有，需要同步调整前端
- 未来可考虑：错误文案区分"参数错误"（用户可见）和"系统错误"（仅日志），进一步提升用户体验
