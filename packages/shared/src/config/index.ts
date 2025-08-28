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
    loginUrl: env.VITE_LOGIN_URL || '/login',
    tokenKey: env.VITE_TOKEN_KEY || 'access_token',
    endpoints: {
      login: env.VITE_AUTH_LOGIN_API || '/core/login',
      // Demo backend uses '/core/admin/detail' for current user info
      me: env.VITE_AUTH_ME_API || '/core/admin/detail',
      logout: env.VITE_AUTH_LOGOUT_API || '/core/logout',
    },
  },
  dev: {
    isDev: env.DEV,
    isProd: env.PROD,
  },
} as const

export const APP_CONSTANTS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  PAGE_SIZE: 'size',
  PAGE_CURRENT: 'current',
  DEFAULT_PID: 'pid',
  CANCEL_RESP_RESOLVER: 'cancelRespResolver',
  HTTP_STATUS: {
    SUCCESS: 200,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    SERVER_ERROR: 500,
  },
} as const

export type Config = typeof config
export type AppConstants = typeof APP_CONSTANTS
export default config
