/**
 * 认证API服务
 * 对应Demo项目的认证和权限接口
 */

import { apiClient } from './baseApi'
import type { ApiResponse } from '../../types'

// ===================================
// 类型定义
// ===================================

export interface LoginRequest {
  username: string
  password: string
  captcha?: string
  captchaKey?: string
}

export interface LoginResponse {
  user: {
    id: string
    username: string
    name: string
    email?: string
    avatar?: string
    roleNames?: string
    orgName?: string
  }
  token?: string
  permissions?: string[]
}

export interface MenuItem {
  id: string
  name: string
  url: string
  type: 'M' | 'V' | 'B' // Menu/View/Button
  icon?: string
  parentId?: string
  sort?: number
  status: number
  children?: MenuItem[]
}

// ===================================
// 认证API类
// ===================================

export class AuthApi {

  // ===================================
  // 登录认证
  // ===================================

  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    return await apiClient.post('/core/login', credentials)
  }

  async logout(): Promise<ApiResponse<void>> {
    return await apiClient.post('/logout')
  }

  async refreshToken(): Promise<ApiResponse<{ token: string }>> {
    return await apiClient.post('/refresh')
  }

  // ===================================
  // 用户信息
  // ===================================

  async getUserInfo(): Promise<ApiResponse<LoginResponse['user']>> {
    return await apiClient.get('/core/admin/detail')
  }

  async updateProfile(data: {
    name?: string
    email?: string
    phone?: string
    avatar?: string
  }): Promise<ApiResponse<any>> {
    return await apiClient.post('/core/center/profile', data)
  }

  async changePassword(data: {
    oldPassword: string
    newPassword: string
  }): Promise<ApiResponse<void>> {
    return await apiClient.post('/core/center/password', data)
  }

  // ===================================
  // 菜单权限
  // ===================================

  async getMenus(): Promise<ApiResponse<MenuItem[]>> {
    return await apiClient.get('/core/menu/bars')
  }

  async getPermissions(): Promise<ApiResponse<string[]>> {
    return await apiClient.get('/core/menu/permissions')
  }

  // ===================================
  // 验证码
  // ===================================

  async getCaptchaCode(): Promise<ApiResponse<{ code: string }>> {
    return await apiClient.get('/valid/code')
  }

  getCaptchaUrl(): string {
    return `${apiClient['baseURL']}/valid/captcha`
  }
}

// ===================================
// 导出实例
// ===================================

export const authApi = new AuthApi()
export default authApi
