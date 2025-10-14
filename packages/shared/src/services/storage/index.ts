/**
 * 存储服务 - 统一管理本地存储
 */

import { StorageKeys } from '../../constants'

// ========================================
// 存储服务类
// ========================================

class StorageService {
  private prefix: string
  
  constructor(prefix: string = 'woat_') {
    this.prefix = prefix
  }
  
  // ========================================
  // 基础方法
  // ========================================
  
  /**
   * 获取完整的键名
   */
  private getKey(key: string): string {
    return `${this.prefix}${key}`
  }
  
  /**
   * 设置存储项
   */
  set(key: string, value: any, expires?: number): void {
    const data = {
      value,
      expires: expires ? Date.now() + expires * 1000 : null
    }
    
    try {
      localStorage.setItem(this.getKey(key), JSON.stringify(data))
    } catch (error) {
      console.error('存储失败:', error)
    }
  }
  
  /**
   * 获取存储项
   */
  get<T = any>(key: string, defaultValue?: T): T | null {
    try {
      const item = localStorage.getItem(this.getKey(key))
      if (!item) return defaultValue ?? null
      
      const data = JSON.parse(item)
      
      // 检查是否过期
      if (data.expires && data.expires < Date.now()) {
        this.remove(key)
        return defaultValue ?? null
      }
      
      return data.value
    } catch (error) {
      console.error('读取存储失败:', error)
      return defaultValue ?? null
    }
  }
  
  /**
   * 移除存储项
   */
  remove(key: string): void {
    localStorage.removeItem(this.getKey(key))
  }
  
  /**
   * 清空所有存储
   */
  clear(): void {
    const keys = Object.keys(localStorage)
    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        localStorage.removeItem(key)
      }
    })
  }
  
  /**
   * 检查键是否存在
   */
  has(key: string): boolean {
    return localStorage.getItem(this.getKey(key)) !== null
  }
  
  // ========================================
  // 业务方法
  // ========================================
  
  /**
   * 设置Token
   */
  setToken(token: string, expires?: number): void {
    this.set(StorageKeys.ACCESS_TOKEN, token, expires)
  }
  
  /**
   * 获取Token
   */
  getToken(): string | null {
    return this.get(StorageKeys.ACCESS_TOKEN)
  }
  
  /**
   * 清除Token
   */
  clearToken(): void {
    this.remove(StorageKeys.ACCESS_TOKEN)
  }
  
  /**
   * 设置用户信息
   */
  setUserInfo(user: any): void {
    this.set(StorageKeys.USER_INFO, user)
  }
  
  /**
   * 获取用户信息
   */
  getUserInfo<T = any>(): T | null {
    return this.get<T>(StorageKeys.USER_INFO)
  }
  
  /**
   * 清除用户信息
   */
  clearUserInfo(): void {
    this.remove(StorageKeys.USER_INFO)
  }
  
  /**
   * 设置权限列表
   */
  setPermissions(permissions: string[]): void {
    this.set(StorageKeys.PERMISSIONS, permissions)
  }
  
  /**
   * 获取权限列表
   */
  getPermissions(): string[] {
    return this.get<string[]>(StorageKeys.PERMISSIONS) || []
  }
  
  /**
   * 清除权限列表
   */
  clearPermissions(): void {
    this.remove(StorageKeys.PERMISSIONS)
  }
  
  /**
   * 清除所有认证信息
   */
  clearAuth(): void {
    this.clearToken()
    this.clearUserInfo()
    this.clearPermissions()
  }
}

// ========================================
// Session存储服务
// ========================================

class SessionService {
  private prefix: string
  
  constructor(prefix: string = 'woat_') {
    this.prefix = prefix
  }
  
  private getKey(key: string): string {
    return `${this.prefix}${key}`
  }
  
  set(key: string, value: any): void {
    try {
      sessionStorage.setItem(this.getKey(key), JSON.stringify(value))
    } catch (error) {
      console.error('Session存储失败:', error)
    }
  }
  
  get<T = any>(key: string, defaultValue?: T): T | null {
    try {
      const item = sessionStorage.getItem(this.getKey(key))
      return item ? JSON.parse(item) : (defaultValue ?? null)
    } catch (error) {
      console.error('Session读取失败:', error)
      return defaultValue ?? null
    }
  }
  
  remove(key: string): void {
    sessionStorage.removeItem(this.getKey(key))
  }
  
  clear(): void {
    const keys = Object.keys(sessionStorage)
    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        sessionStorage.removeItem(key)
      }
    })
  }
  
  has(key: string): boolean {
    return sessionStorage.getItem(this.getKey(key)) !== null
  }
}

// ========================================
// 导出实例
// ========================================

export const storage = new StorageService()
export const session = new SessionService()

export default storage
