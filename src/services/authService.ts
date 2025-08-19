import { LoginForm, User } from '@/types'
import httpClient from './httpClient'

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
  // Login
  async login(credentials: LoginForm) {
    return httpClient.post<LoginResponse>('/auth/login', credentials)
  },

  // Logout
  async logout() {
    return httpClient.post('/auth/logout')
  },

  // Refresh token
  async refreshToken() {
    return httpClient.post<RefreshTokenResponse>('/auth/refresh')
  },

  // Get current user info
  async getCurrentUser() {
    return httpClient.get<User>('/auth/me')
  },

  // Update password
  async updatePassword(data: { oldPassword: string; newPassword: string }) {
    return httpClient.post('/auth/password', data)
  },

  // Get permissions
  async getPermissions() {
    return httpClient.get<string[]>('/auth/permissions')
  },
}
