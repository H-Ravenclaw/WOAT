// 统一配置管理 - 集中所有配置项
// 环境变量读取 + 默认值 + 应用常量

// ===== 环境变量配置 =====
const env = (import.meta as any).env

export const config = {
  // API 配置
  api: {
    baseURL: env.VITE_API_BASE_URL || '/api',
    timeout: Number(env.VITE_API_TIMEOUT) || 10000,
  },

  // 应用信息
  app: {
    title: env.VITE_APP_TITLE || 'IoT Management System',
    version: env.VITE_APP_VERSION || '1.0.0',
  },

  // 认证配置
  auth: {
    loginUrl: env.VITE_LOGIN_URL || '/login',
    tokenKey: env.VITE_TOKEN_KEY || 'access_token',
  },

  // 开发配置
  dev: {
    isDev: env.DEV,
    isProd: env.PROD,
  },
} as const

// ===== 应用常量 =====
export const APP_CONSTANTS = {
  // Token 相关
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  
  // API 参数名
  PAGE_SIZE: 'size',
  PAGE_CURRENT: 'current',
  DEFAULT_PID: 'pid',
  CANCEL_RESP_RESOLVER: 'cancelRespResolver',
  
  // HTTP 状态码
  HTTP_STATUS: {
    SUCCESS: 200,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    SERVER_ERROR: 500,
  },
} as const

// ===== 类型导出 =====
export type Config = typeof config
export type AppConstants = typeof APP_CONSTANTS

// 默认导出配置对象
export default config
