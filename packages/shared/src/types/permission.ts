/**
 * 权限相关类型定义
 */

// ========================================
// 用户类型
// ========================================

export interface User {
  id: string | number
  account: string
  name: string
  avatar?: string
  phone?: string
  email?: string
  status: 'enabled' | 'disabled'
  roles?: Role[]
  roleIds?: (string | number)[]
  roleNames?: string
  permissions?: string[]
  orgId?: string | number
  orgName?: string
  postId?: string | number
  postName?: string
  tenantId?: string | number
  tenantName?: string
  lastLoginTime?: string
  createTime?: string
  [key: string]: any
}

// ========================================
// 角色类型
// ========================================

export interface Role {
  id: string | number
  name: string
  code: string
  description?: string
  status: 'enabled' | 'disabled'
  permissions?: Permission[]
  permissionIds?: (string | number)[]
  menuIds?: (string | number)[]
  createTime?: string
  [key: string]: any
}

// ========================================
// 权限类型
// ========================================

export interface Permission {
  id: string | number
  name: string
  code: string
  type: 'menu' | 'button' | 'api'
  parentId?: string | number
  path?: string
  component?: string
  icon?: string
  sort?: number
  visible?: boolean
  status: 'enabled' | 'disabled'
  children?: Permission[]
  [key: string]: any
}

// ========================================
// 菜单类型
// ========================================

export interface Menu {
  id: string | number
  name: string
  path?: string
  url?: string // demo项目中使用url字段
  component?: string
  icon?: string
  parentId?: string | number
  pid?: string | number // demo项目中使用pid字段
  sort?: number
  visible?: boolean
  cache?: boolean
  target?: '_self' | '_blank' | '_parent' | '_top'
  permission?: string
  type: 'menu' | 'catalog' | 'button' | 'V' // 支持demo项目的V类型（视图类型）
  status: 'enabled' | 'disabled'
  children?: Menu[]
  [key: string]: any
}

// ========================================
// 组织类型
// ========================================

export interface Organization {
  id: string | number
  name: string
  code?: string
  parentId?: string | number
  parentName?: string
  leader?: string
  phone?: string
  email?: string
  sort?: number
  status: 'enabled' | 'disabled'
  children?: Organization[]
  [key: string]: any
}

// ========================================
// 岗位类型
// ========================================

export interface Post {
  id: string | number
  name: string
  code: string
  sort?: number
  status: 'enabled' | 'disabled'
  remark?: string
  createTime?: string
  [key: string]: any
}

// ========================================
// 权限检查
// ========================================

export interface PermissionCheck {
  // 检查单个权限
  has(permission: string): boolean
  
  // 检查多个权限（全部满足）
  hasAll(...permissions: string[]): boolean
  
  // 检查多个权限（任一满足）
  hasAny(...permissions: string[]): boolean
  
  // 检查角色
  hasRole(role: string): boolean
  
  // 检查多个角色（全部满足）
  hasAllRoles(...roles: string[]): boolean
  
  // 检查多个角色（任一满足）
  hasAnyRole(...roles: string[]): boolean
}

// ========================================
// 认证状态
// ========================================

export interface AuthState {
  // 认证状态
  isAuthenticated: boolean
  
  // 用户信息
  user: User | null
  
  // 权限列表
  permissions: string[]
  
  // 角色列表
  roles: Role[]
  
  // 菜单树
  menus: Menu[]
  
  // Token
  accessToken?: string
  refreshToken?: string
  tokenExpire?: number
  
  // 加载状态
  loading: boolean
  
  // 错误信息
  error?: string
}

// ========================================
// 认证服务
// ========================================

import type { LoginCredentials, LoginResponse, TokenResponse } from './api'

export interface AuthService {
  // 登录
  login(credentials: LoginCredentials): Promise<LoginResponse>
  
  // 登出
  logout(): Promise<void>
  
  // 刷新Token
  refreshToken(): Promise<TokenResponse>
  
  // 获取用户信息
  getUserInfo(): Promise<User>
  
  // 获取权限列表
  getPermissions(): Promise<string[]>
  
  // 获取菜单列表
  getMenus(): Promise<Menu[]>
  
  // 检查权限
  checkPermission(permission: string): boolean
  
  // 检查角色
  checkRole(role: string): boolean
}


// ========================================
// 路由守卫
// ========================================

export interface RouteGuard {
  // 路由权限
  permission?: string | string[]
  
  // 角色权限
  role?: string | string[]
  
  // 自定义检查
  check?: () => boolean | Promise<boolean>
  
  // 无权限时的处理
  fallback?: string | (() => void)
  
  // 权限模式
  mode?: 'all' | 'any'
}
