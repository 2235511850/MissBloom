# P1-11 修复摘要：云函数调用无超时和重试机制

> 修复时间：260721  
> 修复批次：P1  

## 问题概述

`store/flowers.js` 中所有 `uni.cloud.callFunction` 调用无超时设置，无重试机制。弱网环境下请求可能长时间挂起，用户体验差。

## 修复方案

在 store 层添加统一的云函数调用封装函数：

```javascript
const CLOUD_CONFIG = {
  timeout: 10000,  // 10秒超时
  maxRetries: 2    // 最多重试2次
}

async function callFunctionWithRetry(name, data, retries = CLOUD_CONFIG.maxRetries) {
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('请求超时')), CLOUD_CONFIG.timeout)
  })

  const callCloud = uni.cloud.callFunction({ name, data })

  try {
    return await Promise.race([callCloud, timeoutPromise])
  } catch (e) {
    if (retries > 0 && e.message === '请求超时') {
      return callFunctionWithRetry(name, data, retries - 1)
    }
    throw e
  }
}
```

## 涉及文件

| 文件 | 修改内容 |
|------|----------|
| `store/flowers.js` | 新增 `callFunctionWithRetry` 封装函数，替换所有 `uni.cloud.callFunction` 调用 |

## 修改详情

1. **新增配置常量**：`CLOUD_CONFIG` 集中管理超时时间和重试次数
2. **新增封装函数**：`callFunctionWithRetry` 使用 `Promise.race` 实现超时控制，递归实现重试
3. **替换所有云函数调用**：
   - `loadFlowers` → `callFunctionWithRetry('getFlowers', ...)`
   - `addFlower` → `callFunctionWithRetry('addFlower', ...)`
   - `updateFlower` → `callFunctionWithRetry('updateFlower', ...)`
   - `batchUpdateFlower` → `callFunctionWithRetry('updateFlower', ...)`

## 行为变更

| 场景 | 修复前 | 修复后 |
|------|--------|--------|
| 正常请求 | 直接调用 | 直接调用（行为不变） |
| 超时（10秒无响应） | 永久挂起 | 自动重试（最多2次） |
| 重试后仍失败 | - | 抛出 `请求超时` 错误 |

## 经验更新

已在 `workflow/lessons-learned.md` 添加：

> `[07-21] 前端云函数调用应封装超时和重试机制，通过 Promise.race + setTimeout 实现，避免弱网环境下请求长时间挂起`

同时移除待验证状态中对应条目。

## 待验证事项

- [ ] 真机弱网环境测试超时和重试行为
- [ ] 确认重试不会导致数据重复创建（如 addFlower）
