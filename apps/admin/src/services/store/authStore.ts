/**
 * 认证状态管理
 * 设计模式：单例模式 - 全局统一的认证状态
 */

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// ===================================
// 类型定义
// ===================================

export interface User {
  id: string
  username: string
  name: string
  email?: string
  avatar?: string
  roleNames?: string
  permissions?: string[]
}

export interface MenuItem {
  id: string
  name: string
  url: string
  type: 'M' | 'V' | 'B' // Menu/View/Button
  icon?: string
  children?: MenuItem[]
}

// ===================================
// Store接口
// ===================================

interface AuthState {
  // 状态
  user: User | null
  token: string | null
  isAuthenticated: boolean
  initialized: boolean
  loading: boolean
  menus: MenuItem[]
  permissions: string[]
  
  // 操作
  login: (user: User, token?: string) => void
  logout: () => void
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  setInitialized: (initialized: boolean) => void
  setLoading: (loading: boolean) => void
  setMenus: (menus: MenuItem[]) => void
  setPermissions: (permissions: string[]) => void
  hasPermission: (permission: string) => boolean
}

// ===================================
// Store实现
// ===================================

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // 初始状态
      user: null,
      token: null,
      isAuthenticated: false,
      initialized: false,
      loading: false,
      menus: [],
      permissions: [],
      
      // 登录
      login: (user: User, token?: string) => {
        set({ 
          user,
          token: token || null,
          isAuthenticated: true,
          loading: false
        })
      },
      
      // 登出
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          menus: [],
          permissions: []
        })
      },
      
      // 设置用户
      setUser: (user: User | null) => {
        set({
          user,
          isAuthenticated: !!user
        })
      },
      
      // 设置令牌
      setToken: (token: string | null) => {
        set({ token })
      },
      
      // 设置初始化状态
      setInitialized: (initialized: boolean) => {
        set({ initialized })
      },
      
      // 设置加载状态
      setLoading: (loading: boolean) => {
        set({ loading })
      },
      
      // 设置菜单
      setMenus: (menus: MenuItem[]) => {
        set({ menus })
      },
      
      // 设置权限
      setPermissions: (permissions: string[]) => {
        set({ permissions })
      },
      
      // 权限检查
      hasPermission: (permission: string) => {
        const { permissions } = get()
        return permissions.includes(permission)
      }
    }),
    {
      name: 'woat-admin-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        initialized: state.initialized,
        menus: state.menus,
        permissions: state.permissions
      })
    }
  )
)
