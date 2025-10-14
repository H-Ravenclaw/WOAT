/**
 * 常量定义
 */

// ========================================
// 系统常量
// ========================================

export const APP_NAME = 'WOAT'
export const APP_VERSION = '1.0.0'

// ========================================
// 存储键名
// ========================================

export const StorageKeys = {
  // 认证相关
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_INFO: 'user_info',
  PERMISSIONS: 'permissions',
  
  // 系统设置
  THEME: 'theme',
  LANGUAGE: 'language',
  SIDEBAR_COLLAPSED: 'sidebar_collapsed',
  
  // 缓存
  DICT_CACHE: 'dict_cache',
  CONFIG_CACHE: 'config_cache'
} as const

// ========================================
// API状态码
// ========================================

export const HttpStatus = {
  SUCCESS: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
} as const

// ========================================
// 分页常量
// ========================================

export const Pagination = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: ['10', '20', '50', '100']
} as const

// ========================================
// 日期格式
// ========================================

export const DateFormat = {
  DATE: 'YYYY-MM-DD',
  TIME: 'HH:mm:ss',
  DATETIME: 'YYYY-MM-DD HH:mm:ss',
  MONTH: 'YYYY-MM',
  YEAR: 'YYYY'
} as const

// ========================================
// 文件上传
// ========================================

export const Upload = {
  MAX_SIZE: 10, // MB
  IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  FILE_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  EXCEL_TYPES: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
} as const

// ========================================
// WebSocket
// ========================================

export const WebSocketEvents = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  MESSAGE: 'message',
  ERROR: 'error',
  HEARTBEAT: 'heartbeat',
  RECONNECT: 'reconnect'
} as const

// ========================================
// 权限模式
// ========================================

export const PermissionMode = {
  ROUTE: 'route', // 路由权限
  BUTTON: 'button', // 按钮权限
  ALL: 'all' // 全部权限
} as const
