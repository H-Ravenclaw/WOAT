/**
 * 认证相关API
 */

import { apiClient } from '../client'
import type { ApiResponse, LoginCredentials, LoginResponse, User, Menu } from '../../../types'

export const authApi = {
  /**
   * 登录
   */
  login: (credentials: LoginCredentials): Promise<LoginResponse> => {
    return apiClient.post('/core/login', credentials) as Promise<LoginResponse>
  },
  
  /**
   * 登出
   */
  logout: () => {
    return apiClient.post<void>('/core/logout')
  },
  
  /**
   * 获取验证码
   */
  getCaptcha: () => {
    return apiClient.get<{ code: string; image: string }>('/valid/captcha')
  },
  
  /**
   * 获取用户信息
   */
  getUserInfo: () => {
    return apiClient.get<User>('/core/admin/detail')
  },
  
  /**
   * 获取权限列表
   */
  getPermissions: () => {
    return apiClient.get<string[]>('/core/menu/permissions')
  },
  
  /**
   * 获取菜单列表
   */
  getMenus: (): Promise<Menu[]> => {
    return apiClient.get<Menu[]>('/core/menu/bars').then(response => response.data)
  },
  
  /**
   * 刷新Token
   */
  refreshToken: () => {
    return apiClient.post<{ token: string }>('/core/auth/refresh')
  },
  
  /**
   * 修改密码
   */
  changePassword: (data: { oldPassword: string; newPassword: string }) => {
    return apiClient.post<void>('/core/center/pwd', data)
  },
  
  /**
   * 修改个人信息
   */
  updateProfile: (data: Partial<User>) => {
    return apiClient.post<void>('/core/center/editUser', data)
  },
  
  /**
   * 上传头像
   */
  uploadAvatar: (file: File) => {
    return apiClient.upload<{ url: string }>('/core/center/avatar', file)
  }
}
