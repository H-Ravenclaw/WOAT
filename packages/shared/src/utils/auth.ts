/**
 * 认证工具函数
 * 用于 Portal 和 Admin 共享的认证逻辑
 */

import { authApi } from '../services/api/modules/auth'
import type { LoginCredentials, User } from '../types'

// ========================================
// 类型定义
// ========================================

/**
 * 认证引导配置
 */
export interface BootstrapAuthOptions {
  /**
   * 会话模式
   * - 'cookie': 使用服务器端 cookie 进行会话管理（推荐）
   * - 'token': 使用客户端 token 进行会话管理
   */
  sessionMode?: 'cookie' | 'token'
  
  /**
   * 是否在启动时验证身份
   */
  validateOnBoot?: boolean
  
  /**
   * 公开路由列表（不需要认证）
   */
  publicRoutes?: string[]
  
  /**
   * 获取用户信息的函数
   */
  fetchMe: () => Promise<any>
  
  /**
   * 设置用户信息的函数
   */
  setUser: (user: any) => void
  
  /**
   * 设置初始化状态的函数
   */
  setInitialized: (initialized: boolean) => void
}

// ========================================
// 认证引导函数
// ========================================

// 防止重复初始化
let isBootstrapping = false
let bootstrapPromise: Promise<boolean> | null = null

/**
 * 引导认证应用
 * 在应用启动时调用，验证用户身份并初始化状态
 * 
 * 🔥 包含防重复初始化保护：如果已有正在进行的初始化，直接返回该 Promise
 * 
 * @param options 引导配置选项
 * @returns Promise<boolean> 是否成功初始化
 */
export async function bootstrapAuthApp(options: BootstrapAuthOptions): Promise<boolean> {
  // 如果正在初始化，直接返回现有的 Promise
  if (isBootstrapping && bootstrapPromise) {
    return bootstrapPromise
  }

  const {
    sessionMode = 'cookie',
    validateOnBoot = true,
    publicRoutes = [],
    fetchMe,
    setUser,
    setInitialized,
  } = options

  isBootstrapping = true
  
  bootstrapPromise = (async () => {
    try {
      // 检查当前路径是否为公开路由
      const currentPath = window.location.pathname
      const isPublicRoute = publicRoutes.some(route => currentPath.startsWith(route))

      // 🔥 关键修复：如果是公开路由，无论 validateOnBoot 设置如何，都跳过身份验证
      if (isPublicRoute) {
        setUser(null) // 确保公开路由下用户状态为空
        setInitialized(true)
        return true
      }

      // 如果需要验证身份且不是公开路由
      if (validateOnBoot) {
        try {
          // 调用 fetchMe 获取用户信息
          const user = await fetchMe()
          
          // 设置用户信息
          if (user) {
            setUser(user)
          }
          
          // 标记为已初始化
          setInitialized(true)
          return true
        } catch (error) {
          // 验证失败，清除用户状态
          setUser(null)
          setInitialized(true)
          return false
        }
      }

      // 不需要验证，直接标记为已初始化
      setInitialized(true)
      return true
    } catch (error) {
      console.error('❌ 认证引导失败:', error)
      setInitialized(true)
      return false
    } finally {
      // 初始化完成，重置标志
      isBootstrapping = false
      bootstrapPromise = null
    }
  })()
  
  return bootstrapPromise
}

// ========================================
// 获取用户信息
// ========================================

// 请求去重：防止并发多个 fetchMe 请求
let fetchMePromise: Promise<User> | null = null

/**
 * 获取当前登录用户信息
 * 通过调用后端 API 验证 Cookie 会话
 * 
 * 🔥 包含请求去重逻辑：如果已有正在进行的请求，直接返回该 Promise
 * 
 * @returns Promise<User> 用户信息
 */
export async function fetchMe(): Promise<User> {
  // 如果已有正在进行的请求，直接返回
  if (fetchMePromise) {
    return fetchMePromise
  }
  
  try {
    // 创建新的请求 Promise
    fetchMePromise = (async () => {
      const response = await authApi.getUserInfo()
      
      // 智能适配不同的响应格式
      let userData: any = response
      
      // 如果响应包含 data 字段，提取 data
      if (response && typeof response === 'object') {
        if ('data' in response && response.data) {
          userData = response.data
        }
      }
      
      return userData as User
    })()
    
    const result = await fetchMePromise
    return result
  } catch (error) {
    throw error
  } finally {
    fetchMePromise = null
  }
}

// ========================================
// 登录函数
// ========================================

/**
 * 用户登录
 * 
 * @param credentials 登录凭证 { username, password, code? }
 * @returns Promise<any> 登录响应
 */
export async function login(credentials: { username: string; password: string; code?: string }): Promise<any> {
  try {
    // 转换参数格式为 API 期望的格式
    const loginData: LoginCredentials = {
      account: credentials.username,
      password: credentials.password,
      code: credentials.code || '',
    }
    
    const response = await authApi.login(loginData)
    
    // 智能适配响应格式
    let result: any = response
    
    if (response && typeof response === 'object') {
      // 如果有 data 字段，提取 data
      if ('data' in response && response.data) {
        result = response.data
      }
      
      // 如果成功标志存在
      if ('success' in response && !(response as any).success) {
        throw new Error((response as any).message || '登录失败')
      }
    }
    
    return result
  } catch (error: any) {
    console.error('❌ 登录失败:', error)
    
    // 提取错误信息
    const errorMessage = error?.message || error?.data?.message || '登录失败，请稍后重试'
    
    throw new Error(errorMessage)
  }
}

// ========================================
// 登出函数
// ========================================

/**
 * 用户登出
 * 
 * @returns Promise<void>
 */
export async function logout(): Promise<void> {
  try {
    await authApi.logout()
  } catch (error) {
    console.error('❌ 登出失败:', error)
    // 即使登出失败，也要清除本地状态
  }
}

export default {
  bootstrapAuthApp,
  fetchMe,
  login,
  logout,
}

