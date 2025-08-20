import { LoginForm, User } from '@/core/types'
import httpClient from '@shared/core/http'

interface LoginResponse {
  user: User
  token: string
  refreshToken: string
}

interface RefreshTokenResponse {
  user: User
  token: string
}

export const authService = {
  // Login - 匹配原项目接口
  async login(credentials: LoginForm) {
    return httpClient.post<LoginResponse>(`/core/login?code=${credentials.code || ''}`, credentials)
  },

  // Logout
  async logout() {
    return httpClient.post('/core/logout')
  },

  // Refresh token (如果后端支持)
  async refreshToken() {
    return httpClient.post<RefreshTokenResponse>('/auth/refresh')
  },

  // Get current user info
  async getCurrentUser() {
    return httpClient.get<User>('/core/admin/detail')
  },

  // Update password
  async updatePassword(data: { oldPassword: string; newPassword: string }) {
    return httpClient.post('/auth/password', data)
  },

  // Get permissions
  async getPermissions() {
    return httpClient.get<string[]>('/core/menu/permissions')
  },
}
