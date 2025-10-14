/**
 * 认证状态管理基类
 * 用于 Portal 和 Admin 共享认证状态
 */

import type { StoreApi, UseBoundStore } from 'zustand'

// ========================================
// 类型定义
// ========================================

/**
 * 基础用户类型
 */
export interface BaseUser {
  id: string | number
  username: string
  name?: string
  email?: string
  avatar?: string
  role?: string
  [key: string]: any
}

/**
 * 认证基础状态
 */
export interface AuthBaseState<TUser = BaseUser> {
  // 用户信息
  user: TUser | null
  // 访问令牌（仅用于显示，实际认证由 cookie 处理）
  token: string | null
  // 是否已认证
  isAuthenticated: boolean
  // 是否已初始化（用于首次加载时的身份验证）
  initialized: boolean
  // 加载状态
  loading: boolean
  // 菜单列表
  menus: any[]
  // 权限列表
  permissions: string[]
}

/**
 * 认证基础操作
 */
export interface AuthBaseActions<TUser = BaseUser> {
  // 登录
  login: (user: TUser, token?: string) => void
  // 登出
  logout: () => void
  // 设置用户
  setUser: (user: TUser | null) => void
  // 设置令牌
  setToken: (token: string | null) => void
  // 设置初始化状态
  setInitialized: (initialized: boolean) => void
  // 设置加载状态
  setLoading: (loading: boolean) => void
  // 设置菜单
  setMenus: (menus: any[]) => void
  // 设置权限
  setPermissions: (permissions: string[]) => void
}

// ========================================
// 创建认证状态切片
// ========================================

/**
 * 创建认证状态管理的基础切片
 * @param set Zustand 的 set 函数
 */
export function createAuthBaseSlice<TUser = BaseUser>(
  set: (partial: Partial<AuthBaseState<TUser> & AuthBaseActions<TUser>>) => void
): AuthBaseState<TUser> & AuthBaseActions<TUser> {
  return {
    // 初始状态
    user: null,
    token: null,
    isAuthenticated: false,
    initialized: false,
    loading: false,
    menus: [],
    permissions: [],

    // 操作方法
    login: (user: TUser, token?: string) => {
      set({
        user,
        token: token || null,
        isAuthenticated: true,
        loading: false,
      })
    },

    logout: () => {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        menus: [],
        permissions: [],
      })
    },

    setUser: (user: TUser | null) => {
      set({
        user,
        isAuthenticated: !!user,
      })
    },

    setToken: (token: string | null) => {
      set({ token })
    },

    setInitialized: (initialized: boolean) => {
      set({ initialized })
    },

    setLoading: (loading: boolean) => {
      set({ loading })
    },

    setMenus: (menus: any[]) => {
      set({ menus })
    },

    setPermissions: (permissions: string[]) => {
      set({ permissions })
    },
  }
}

// ========================================
// Token 同步
// ========================================

/**
 * 绑定认证令牌同步（用于跨标签页/应用同步）
 * 监听 localStorage 的 access_token 变化
 * 
 * @param store Zustand store 实例
 */
export function bindAuthTokenSync<TUser = BaseUser>(
  store: UseBoundStore<StoreApi<AuthBaseState<TUser> & AuthBaseActions<TUser>>>
) {
  // 监听 storage 事件（跨标签页）
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === 'access_token') {
      const newToken = e.newValue
      const currentToken = store.getState().token

      // Token 发生变化
      if (newToken !== currentToken) {
        if (newToken) {
          // 有新 token，但需要重新验证用户身份
          store.getState().setToken(newToken)
        } else {
          // Token 被删除，登出
          store.getState().logout()
        }
      }
    }
  }

  // 添加事件监听
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorageChange)

    // 返回清理函数
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }
}

export default createAuthBaseSlice

