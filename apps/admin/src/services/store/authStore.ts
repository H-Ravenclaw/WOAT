/**
 * 认证状态管理
 * 设计模式：单例模式 - 全局统一的认证状态
 */

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { userApi } from '@shared'

// ===================================
// 类型定义
// ===================================

export interface User {
  id: string
  username?: string
  account?: string // 用户账号
  name: string
  email?: string
  phone?: string
  sex?: string
  remark?: string
  avatar?: string
  roleNames?: string
  roleIds?: (string | number)[]
  orgName?: string
  postName?: string
  roleId?: string | number  // 用户的角色ID
  [key: string]: any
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
  permissions: string[]  // 后端权限字符串数组
  authMap: Record<string, boolean>  // 权限映射表，用于快速查找
  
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
  refreshUserInfo: () => Promise<void>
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
      authMap: {},
      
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
          permissions: [],
          authMap: {}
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
        // 构建权限映射表，用于快速查找
        const authMap: Record<string, boolean> = {}
        permissions.forEach(perm => {
          authMap[perm] = true
        })
        set({ permissions, authMap })
      },
      
      // 权限检查
      hasPermission: (permission: string) => {
        const { authMap } = get()
        return authMap[permission] === true
      },
      
      // 刷新用户信息
      refreshUserInfo: async () => {
        try {
          const response = await userApi.getCurrentUser()
          const userData = (response as any).data || response
          set({ user: userData })
        } catch (error) {
          console.error('刷新用户信息失败:', error)
        }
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
        permissions: state.permissions,
        authMap: state.authMap
      })
    }
  )
)
