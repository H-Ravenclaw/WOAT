/**
 * 应用全局状态管理
 * 设计模式：状态模式 - 管理应用的不同状态
 */

import { create } from 'zustand'

// ===================================
// 类型定义
// ===================================

export type ThemeMode = 'light' | 'dark' | 'auto'
export type Language = 'zh-CN' | 'en-US'

// ===================================
// Store接口
// ===================================

interface AppState {
  // 状态
  theme: ThemeMode
  language: Language
  sidebarCollapsed: boolean
  loading: boolean
  
  // 操作
  setTheme: (theme: ThemeMode) => void
  setLanguage: (language: Language) => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setGlobalLoading: (loading: boolean) => void
}

// ===================================
// Store实现
// ===================================

export const useAppStore = create<AppState>()((set) => ({
  // 初始状态
  theme: 'light',
  language: 'zh-CN',
  sidebarCollapsed: false,
  loading: false,
  
  // 操作方法
  setTheme: (theme: ThemeMode) => set({ theme }),
  setLanguage: (language: Language) => set({ language }),
  setSidebarCollapsed: (collapsed: boolean) => set({ sidebarCollapsed: collapsed }),
  setGlobalLoading: (loading: boolean) => set({ loading })
}))
