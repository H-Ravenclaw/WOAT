/**
 * 配置管理
 * 统一管理应用配置，包括环境变量和动态配置
 */

// ========================================
// 获取环境变量
// ========================================

/**
 * 获取环境变量值
 * 兼容 Vite 和 Create React App
 */
function getEnv(key: string): string | undefined {
  // Vite 环境变量
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return (import.meta.env as any)[key]
  }
  
  // Create React App 环境变量
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key]
  }
  
  return undefined
}

/**
 * 判断是否为开发环境
 */
function isDev(): boolean {
  const mode = getEnv('MODE') || getEnv('NODE_ENV')
  return mode === 'development'
}

// ========================================
// 配置对象
// ========================================

/**
 * 应用配置
 */
export const config = {
  /**
   * 应用信息
   */
  app: {
    name: getEnv('VITE_APP_TITLE') || 'WOAT Platform',
    version: getEnv('VITE_APP_VERSION') || '1.0.0',
  },
  
  /**
   * API 配置
   */
  api: {
    baseURL: (() => {
      const url = getEnv('VITE_API_BASE_URL')
      if (!url) throw new Error('❌ VITE_API_BASE_URL 环境变量未配置')
      return url
    })(),
    timeout: parseInt(getEnv('VITE_API_TIMEOUT') || '20000'),
    proxyTarget: getEnv('VITE_API_PROXY_TARGET'),
  },
  
  /**
   * 认证配置
   */
  auth: {
    /**
     * 登录页面 URL
     * 根据环境和应用类型动态计算
     */
    loginUrl: (() => {
      const isDevMode = isDev()
      
      if (isDevMode) {
        // 开发环境：使用环境变量配置的 Portal 登录 URL
        return getEnv('VITE_PORTAL_URL')
      }
      
      // 生产环境：使用根路径登录页
      return getEnv('VITE_LOGIN_URL')
    })(),
    
    /**
     * Admin 应用 URL
     */
    adminUrl: (() => {
      const isDevMode = isDev()
      
      if (isDevMode) {
        // 开发环境：使用环境变量配置的 Admin URL
        return getEnv('VITE_ADMIN_URL')
      }
      
      // 生产环境：使用 Admin 基础路径
      const adminBasePath = getEnv('VITE_ADMIN_BASE_PATH')
      if (!adminBasePath) throw new Error('❌ VITE_ADMIN_BASE_PATH 环境变量未配置')
      return adminBasePath
    })(),
    
    /**
     * Admin 基础路径
     */
    adminBasePath: (() => {
      const path = getEnv('VITE_ADMIN_BASE_PATH')
      if (!path) throw new Error('❌ VITE_ADMIN_BASE_PATH 环境变量未配置')
      return path
    })(),
    
    /**
     * Token 存储键名
     */
    tokenKey: getEnv('VITE_TOKEN_KEY') || 'access_token',
    
    /**
     * 是否在启动时验证身份
     */
    validateOnBoot: getEnv('VITE_AUTH_VALIDATE_ON_BOOT') === 'true',
  },
  
  /**
   * IoT WebSocket 配置
   */
  iot: {
    wsUrl: (() => {
      const url = getEnv('VITE_IOT_WS_URL')
      if (!url) throw new Error('❌ VITE_IOT_WS_URL 环境变量未配置')
      return url
    })(),
  },
  
  /**
   * 开发工具
   */
  dev: {
    enableMsw: getEnv('VITE_ENABLE_MSW') === 'true',
    devTools: getEnv('VITE_DEV_TOOLS') === 'true',
  },
}

/**
 * 判断当前应用是否为 Admin
 */
export function isAdminApp(): boolean {
  if (typeof window === 'undefined') return false
  
  const pathname = window.location.pathname
  const port = window.location.port
  const adminBasePath = config.auth.adminBasePath
  
  // 检查路径是否以 Admin 基础路径开头
  if (pathname.startsWith(adminBasePath)) {
    return true
  }
  
  // 开发环境检查端口
  if (isDev() && port === '5173') {
    return true
  }
  
  return false
}

/**
 * 判断当前应用是否为 Portal
 */
export function isPortalApp(): boolean {
  return !isAdminApp()
}

/**
 * 获取登录页面 URL
 * 根据应用类型和环境返回正确的登录页面地址
 */
export function getLoginUrl(): string {
  return config.auth.loginUrl
}

/**
 * 获取 Admin 首页 URL
 * 根据环境返回正确的 Admin 首页地址
 */
export function getAdminHomeUrl(): string {
  const isDevMode = isDev()
  const adminUrl = config.auth.adminUrl
  
  // 🔥 简化逻辑：直接在 adminUrl 后面加 /dashboard
  // 环境变量已经包含了完整的基础路径
  return `${adminUrl}/dashboard`
}

/**
 * 获取WebSocket连接URL
 * 用于IoT实时数据连接
 */
export function getWebSocketUrl(): string {
  const wsUrl = getEnv('VITE_WS_URL')
  
  if (wsUrl) {
    return wsUrl
  }
  
  // 如果没有配置专门的WebSocket URL，基于API URL生成
  const apiUrl = config.api.baseURL
  return apiUrl.replace(/^http/, 'ws') + '/ws'
}

export default config

