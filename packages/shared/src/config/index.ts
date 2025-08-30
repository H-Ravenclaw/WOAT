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
      // Prefer explicit portal login URL in dev
      if (env.DEV) {
        if (env.VITE_PORTAL_URL_DEV) return env.VITE_PORTAL_URL_DEV
        // Fallback to same host with :5174/login
        try {
          const { protocol, hostname } = window.location as any
          return `${protocol}//${hostname}:5174/login`
        } catch {
          // SSR or not in browser
        }
      }
      return env.VITE_LOGIN_URL || '/login'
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

export type Config = typeof config
export type AppConstants = typeof APP_CONSTANTS
export default config
