/**
 * 服务层 - 提供统一的服务接口
 */

// API服务
export * from './api'

// WebSocket服务
export * from './websocket'

// 认证服务
export * from './auth'

// 字典服务
export * from './dict'

// 存储服务
export * from './storage'

// 权限服务
export * from './permission'

// 错误处理服务
export * from './error'

// API重试和取消
export { retryRequest, retryInterceptor, RequestCancelManager, requestCancelManager, withCancellation } from './api/retry'

// TanStack Query 服务
export * from './query'
