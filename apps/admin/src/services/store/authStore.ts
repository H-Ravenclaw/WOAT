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
  isAuthenticated: boolean
  loading: boolean
  menus: MenuItem[]
  permissions: string[]
  
  // 操作
  login: (user: User) => void
  logout: () => void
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
      isAuthenticated: false,
      loading: false,
      menus: [],
      permissions: [],
      
      // 登录
      login: (user: User) => {
        set({ 
          user, 
          isAuthenticated: true,
          loading: false
        })
      },
      
      // 登出
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          menus: [],
          permissions: []
        })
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
      name: 'woat-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        menus: state.menus,
        permissions: state.permissions
      })
    }
  )
)
