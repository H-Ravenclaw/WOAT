/**
 * API相关类型定义
 */

// ========================================
// API响应类型
// ========================================

export interface ApiResponse<T = any> {
  code: number
  success: boolean
  message: string
  data: T
  timestamp?: number
  traceId?: string
}

export interface PaginatedData<T = any> {
  records: T[]
  total: number
  current: number
  size: number
  pages?: number
}

export type ApiPaginatedResponse<T = any> = ApiResponse<PaginatedData<T>>

// ========================================
// API请求类型
// ========================================

export interface PaginationParams {
  current?: number
  size?: number
  // 支持demo项目的分页参数
  page?: number
  pageSize?: number
}

export interface SortParams {
  field?: string
  order?: 'ascend' | 'descend' | 'asc' | 'desc'
}

export interface SearchParams extends PaginationParams, SortParams {
  [key: string]: any
}

// ========================================
// API配置类型
// ========================================

export interface ApiConfig {
  baseURL?: string
  timeout?: number
  headers?: Record<string, string>
  withCredentials?: boolean
  transformRequest?: (data: any) => any
  transformResponse?: (data: any) => any
  validateStatus?: (status: number) => boolean
  cancelToken?: any
}

// ========================================
// API错误类型
// ========================================

export class ApiError extends Error {
  code: number
  data?: any
  
  constructor(message: string, code: number = 500, data?: any) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.data = data
  }
}

// ========================================
// WebSocket类型
// ========================================

export interface WebSocketMessage<T = any> {
  type: string
  data: T
  timestamp?: number
  [key: string]: any
}

export interface WebSocketConfig {
  url: string
  protocols?: string | string[]
  reconnect?: boolean
  reconnectInterval?: number
  reconnectAttempts?: number
  heartbeatInterval?: number
  onOpen?: (event: Event) => void
  onMessage?: (data: any) => void
  onError?: (event: Event) => void
  onClose?: (event: CloseEvent) => void
}

// ========================================
// 认证类型
// ========================================

export interface LoginCredentials {
  account: string
  password: string
  code?: string
  captcha?: string
  remember?: boolean
  [key: string]: any
}

export interface LoginResponse extends ApiResponse<{
  user: any
  accessToken: string
  refreshToken?: string
  expire?: number
  permissions?: string[]
  menus?: any[]
}> {}

export interface TokenResponse {
  accessToken: string
  refreshToken?: string
  expire?: number
}

