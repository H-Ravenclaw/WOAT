/**
 * React上下文提供者
 */

import React, { createContext, useContext, ReactNode } from 'react'
import type { User, AuthState, PermissionCheck } from '../types'

// ========================================
// 认证上下文
// ========================================

interface AuthContextValue extends AuthState {
  login: (credentials: any) => Promise<void>
  logout: () => Promise<void>
  updateUser: (user: Partial<User>) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: ReactNode; value: AuthContextValue }> = ({ children, value }) => {
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ========================================
// 权限上下文
// ========================================

const PermissionContext = createContext<PermissionCheck | undefined>(undefined)

export const usePermission = () => {
  const context = useContext(PermissionContext)
  if (!context) {
    throw new Error('usePermission must be used within PermissionProvider')
  }
  return context
}

export const PermissionProvider: React.FC<{ children: ReactNode; value: PermissionCheck }> = ({ children, value }) => {
  return <PermissionContext.Provider value={value}>{children}</PermissionContext.Provider>
}

// ========================================
// 配置上下文
// ========================================

interface ConfigContextValue {
  apiBaseUrl: string
  wsUrl: string
  uploadUrl: string
  [key: string]: any
}

const ConfigContext = createContext<ConfigContextValue | undefined>(undefined)

export const useConfig = () => {
  const context = useContext(ConfigContext)
  if (!context) {
    throw new Error('useConfig must be used within ConfigProvider')
  }
  return context
}

export const ConfigProvider: React.FC<{ children: ReactNode; value: ConfigContextValue }> = ({ children, value }) => {
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
}
