// Shared configuration for all apps
const env = (import.meta as any).env

export const config = {
  api: {
    baseURL: env.VITE_API_BASE_URL || '/api',
    timeout: Number(env.VITE_API_TIMEOUT) || 10000,
  },
  app: {
    title: env.VITE_APP_TITLE || 'IoT Management System',
    version: env.VITE_APP_VERSION || '1.0.0',
  },
  auth: {
    loginUrl: (() => {
      if (env.DEV) {
        if (!env.VITE_PORTAL_URL_DEV) {
          throw new Error('VITE_PORTAL_URL_DEV environment variable is required in development mode')
        }
        return env.VITE_PORTAL_URL_DEV
      }
      if (!env.VITE_LOGIN_URL) {
        throw new Error('VITE_LOGIN_URL environment variable is required in production mode')
      }
      return env.VITE_LOGIN_URL
    })(),
    endpoints: {
      login: env.VITE_AUTH_LOGIN_API || '/core/login',
      logout: env.VITE_AUTH_LOGOUT_API || '/core/logout',
      me: env.VITE_AUTH_ME_API || '/core/admin/detail',
    },
  },
  dev: {
    isDev: env.DEV,
    isProd: env.PROD,
  },
} as const

export const APP_CONSTANTS = {
  PAGE_SIZE: 'size',
  PAGE_CURRENT: 'current',
  DEFAULT_PID: 'pid',
  HTTP_STATUS: {
    SUCCESS: 200,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    SERVER_ERROR: 500,
  },
} as const

/**
 * 获取 WebSocket URL
 */
export const getWebSocketUrl = (): string => {
  const wsUrl = env.VITE_IOT_WS_URL
  if (wsUrl) return wsUrl
  
  // 从 API 代理目标推断 WebSocket URL
  const apiTarget = env.VITE_API_PROXY_TARGET
  if (apiTarget) {
    return apiTarget.replace(/^https?:/, 'ws:').replace('/api', '/ws/iot/realtime')
  }
  
  // 如果没有配置环境变量，抛出错误而不是使用硬编码回退
  throw new Error('WebSocket URL not configured. Please set VITE_IOT_WS_URL or VITE_API_PROXY_TARGET environment variable.')
}

export type Config = typeof config
export type AppConstants = typeof APP_CONSTANTS
export default config
