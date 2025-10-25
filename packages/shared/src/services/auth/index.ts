/**
 * 认证服务 - 统一管理用户认证
 */

import { authApi } from '../api/modules/auth'
import { storage } from '../storage'
import { permissionService } from '../permission'
import type { LoginCredentials, LoginResponse, User, Menu, AuthService } from '../../types'
import { config, getLoginUrl } from '../../utils/config'
import { StorageKeys } from '../../constants'

// ========================================
// 认证服务类
// ========================================

class AuthServiceImpl implements AuthService {
  private user: User | null = null
  private menus: Menu[] = []
  private permissions: string[] = []
  
  constructor() {
    this.init()
  }
  
  /**
   * 初始化
   */
  private async init(): Promise<void> {
    // 如果有Token，尝试获取用户信息
    const token = storage.getToken()
    if (token) {
      try {
        await this.loadUserInfo()
      } catch (error) {
        // Token无效，清除认证信息
        this.clearAuth()
      }
    }
  }
  
  /**
   * 登录
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await authApi.login(credentials)
      
      if (response.success && response.data) {
        const data = response.data
        const { user, accessToken, permissions, menus } = data
        
        // 保存Token
        storage.setToken(accessToken, data.expire)
        
        // 保存用户信息
        this.user = user
        storage.setUserInfo(user)
        
        // 设置权限
        if (permissions) {
          this.permissions = permissions
          storage.setPermissions(permissions)
          permissionService.setPermissions(permissions)
        }
        
        // 设置菜单
        if (menus) {
          this.menus = menus
        }
        
        // 设置用户到权限服务
        permissionService.setUser(user)
        
        // 如果没有权限数据，单独获取
        if (!permissions) {
          await this.loadPermissions()
        }
        
        // 如果没有菜单数据，单独获取
        if (!menus) {
          await this.loadMenus()
        }
      }
      
      return response as any
    } catch (error) {
      throw error
    }
  }
  
  /**
   * 登出
   */
  async logout(): Promise<void> {
    try {
      // 调用后端登出接口
      await authApi.logout()
    } catch (error) {
      // 忽略登出错误
      console.error('登出失败:', error)
    } finally {
      // 清除本地认证信息
      this.clearAuth()
      
      // 跳转到登录页（使用环境变量配置）
      window.location.href = getLoginUrl()
    }
  }
  
  /**
   * 刷新Token
   */
  async refreshToken(): Promise<any> {
    try {
      const response = await authApi.refreshToken()
      
      if (response.success && response.data) {
        const { token } = response.data
        storage.setToken(token)
        
        return {
          accessToken: token,
          expire: 7200
        }
      }
      
      throw new Error('刷新Token失败')
    } catch (error) {
      // Token刷新失败，清除认证信息
      this.clearAuth()
      throw error
    }
  }
  
  /**
   * 获取用户信息
   */
  async getUserInfo(): Promise<User> {
    if (this.user) {
      return this.user
    }
    
    return this.loadUserInfo()
  }
  
  /**
   * 加载用户信息
   */
  private async loadUserInfo(): Promise<User> {
    const response = await authApi.getUserInfo()
    
    if (response.success && response.data) {
      this.user = response.data
      storage.setUserInfo(response.data)
      permissionService.setUser(response.data)
      return response.data
    }
    
    throw new Error('获取用户信息失败')
  }
  
  /**
   * 获取权限列表
   */
  async getPermissions(): Promise<string[]> {
    if (this.permissions.length > 0) {
      return this.permissions
    }
    
    return this.loadPermissions()
  }
  
  /**
   * 加载权限列表
   */
  private async loadPermissions(): Promise<string[]> {
    const response = await authApi.getPermissions()
    
    if (response.success && response.data) {
      this.permissions = response.data
      storage.setPermissions(response.data)
      permissionService.setPermissions(response.data)
      return response.data
    }
    
    return []
  }
  
  /**
   * 获取菜单列表
   */
  async getMenus(): Promise<Menu[]> {
    if (this.menus.length > 0) {
      return this.menus
    }
    
    return this.loadMenus()
  }
  
  /**
   * 加载菜单列表
   */
  private async loadMenus(): Promise<Menu[]> {
    const response = await authApi.getMenus()
    
    if (response.success && response.data) {
      this.menus = response.data
      return response.data
    }
    
    return []
  }
  
  /**
   * 检查权限
   */
  checkPermission(permission: string): boolean {
    return permissionService.has(permission)
  }
  
  /**
   * 检查角色
   */
  checkRole(role: string): boolean {
    return permissionService.hasRole(role)
  }
  
  /**
   * 清除认证信息
   */
  private clearAuth(): void {
    this.user = null
    this.menus = []
    this.permissions = []
    
    storage.clearAuth()
    permissionService.clear()
  }
  
  /**
   * 是否已登录
   */
  isAuthenticated(): boolean {
    return !!storage.getToken() && !!this.user
  }
  
  /**
   * 获取当前用户
   */
  getCurrentUser(): User | null {
    return this.user
  }
  
  /**
   * 修改密码
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    const response = await authApi.changePassword({ oldPassword, newPassword })
    
    if (!response.success) {
      throw new Error(response.message || '修改密码失败')
    }
  }
  
  /**
   * 更新个人信息
   */
  async updateProfile(data: Partial<User>): Promise<void> {
    const response = await authApi.updateProfile(data)
    
    if (response.success) {
      // 更新本地用户信息
      if (this.user) {
        this.user = { ...this.user, ...data }
        storage.setUserInfo(this.user)
      }
    } else {
      throw new Error(response.message || '更新个人信息失败')
    }
  }
}

// ========================================
// 导出实例
// ========================================

export const authService = new AuthServiceImpl()

export default authService
