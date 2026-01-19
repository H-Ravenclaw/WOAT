/**
 * 权限服务 - 统一管理权限检查
 */

import { storage } from '../storage'
import { StorageKeys } from '../../constants'
import type { User, Role, PermissionCheck } from '../../types'

// ========================================
// 权限服务类
// ========================================

class PermissionService implements PermissionCheck {
  private permissions: Set<string> = new Set()
  private roles: Set<string> = new Set()
  private user: User | null = null
  
  constructor() {
    this.init()
  }
  
  /**
   * 初始化权限数据
   */
  private init(): void {
    // 从存储中加载权限
    const permissions = storage.getPermissions()
    this.permissions = new Set(permissions)
    
    // 从存储中加载用户信息
    const user = storage.getUserInfo<User>()
    if (user) {
      this.setUser(user)
    }
  }
  
  // ========================================
  // 设置数据
  // ========================================
  
  /**
   * 设置用户信息
   */
  setUser(user: User): void {
    this.user = user
    
    // 设置角色
    if (user.roles) {
      this.roles = new Set(user.roles.map((r: Role) => r.code))
    } else if (user.roleNames) {
      // 兼容旧格式
      this.roles = new Set(user.roleNames.split(','))
    }
    
    // 设置权限
    if (user.permissions) {
      this.permissions = new Set(user.permissions)
    }
  }
  
  /**
   * 设置权限列表
   */
  setPermissions(permissions: string[]): void {
    this.permissions = new Set(permissions)
    storage.setPermissions(permissions)
  }
  
  /**
   * 设置角色列表
   */
  setRoles(roles: string[] | Role[]): void {
    if (roles.length > 0) {
      if (typeof roles[0] === 'string') {
        this.roles = new Set(roles as string[])
      } else {
        this.roles = new Set((roles as Role[]).map(r => r.code))
      }
    }
  }
  
  /**
   * 清除权限数据
   */
  clear(): void {
    this.permissions.clear()
    this.roles.clear()
    this.user = null
  }
  
  // ========================================
  // 权限检查
  // ========================================
  
  /**
   * 检查单个权限
   */
  has(permission: string): boolean {
    // 超级管理员拥有所有权限
    if (this.isAdmin()) return true
    
    // 支持通配符
    if (permission.includes('*')) {
      const pattern = new RegExp('^' + permission.replace(/\*/g, '.*') + '$')
      return Array.from(this.permissions).some(p => pattern.test(p))
    }
    
    return this.permissions.has(permission)
  }
  
  /**
   * 检查多个权限（全部满足）
   */
  hasAll(...permissions: string[]): boolean {
    return permissions.every(p => this.has(p))
  }
  
  /**
   * 检查多个权限（任一满足）
   */
  hasAny(...permissions: string[]): boolean {
    return permissions.some(p => this.has(p))
  }
  
  /**
   * 检查角色
   */
  hasRole(role: string): boolean {
    return this.roles.has(role)
  }
  
  /**
   * 检查多个角色（全部满足）
   */
  hasAllRoles(...roles: string[]): boolean {
    return roles.every(r => this.hasRole(r))
  }
  
  /**
   * 检查多个角色（任一满足）
   */
  hasAnyRole(...roles: string[]): boolean {
    return roles.some(r => this.hasRole(r))
  }
  
  // ========================================
  // 辅助方法
  // ========================================
  
  /**
   * 是否为超级管理员
   */
  isAdmin(): boolean {
    // 直接基于角色集合判断，避免与 hasRole 形成递归
    return (
      this.roles.has('admin') ||
      this.roles.has('super_admin') ||
      this.roles.has('administrator')
    )
  }
  
  /**
   * 是否已登录
   */
  isAuthenticated(): boolean {
    return !!this.user && !!storage.getToken()
  }
  
  /**
   * 获取当前用户
   */
  getUser(): User | null {
    return this.user
  }
  
  /**
   * 获取所有权限
   */
  getPermissions(): string[] {
    return Array.from(this.permissions)
  }
  
  /**
   * 获取所有角色
   */
  getRoles(): string[] {
    return Array.from(this.roles)
  }
  
  /**
   * 过滤有权限的菜单
   */
  filterMenus(menus: any[]): any[] {
    return menus.filter(menu => {
      // 检查权限
      if (menu.permission && !this.has(menu.permission)) {
        return false
      }
      
      // 递归过滤子菜单
      if (menu.children && menu.children.length > 0) {
        menu.children = this.filterMenus(menu.children)
        // 如果子菜单都没权限，父菜单也不显示
        return menu.children.length > 0
      }
      
      return true
    })
  }
  
  /**
   * 检查路由权限
   */
  checkRoute(route: { path?: string; permission?: string | string[]; role?: string | string[] }): boolean {
    // 检查权限
    if (route.permission) {
      const permissions = Array.isArray(route.permission) ? route.permission : [route.permission]
      if (!this.hasAny(...permissions)) {
        return false
      }
    }
    
    // 检查角色
    if (route.role) {
      const roles = Array.isArray(route.role) ? route.role : [route.role]
      if (!this.hasAnyRole(...roles)) {
        return false
      }
    }
    
    return true
  }
}

// ========================================
// 导出实例
// ========================================

export const permissionService = new PermissionService()

export default permissionService
