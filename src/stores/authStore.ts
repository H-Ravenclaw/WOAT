import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, LoginForm } from '@/types'
import { authService } from '@/services/authService'
import config from '@/config/env'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

interface AuthActions {
  login: (credentials: LoginForm) => Promise<void>
  logout: () => void
  refreshToken: () => Promise<void>
  clearError: () => void
  setLoading: (loading: boolean) => void
}

type AuthStore = AuthState & AuthActions

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (credentials: LoginForm) => {
        try {
          set({ isLoading: true, error: null })
          
          const response = await authService.login(credentials)
          const { user, token } = response.data
          
          // Store token in localStorage
          localStorage.setItem(config.auth.tokenKey, token)
          
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
        } catch (error: any) {
          set({
            error: error.message || '登录失败',
            isLoading: false,
            isAuthenticated: false,
          })
          throw error
        }
      },

      logout: () => {
        // Clear token from localStorage
        localStorage.removeItem(config.auth.tokenKey)
        
        // Reset state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        })
        
        // Call logout API
        authService.logout().catch(console.error)
      },

      refreshToken: async () => {
        try {
          const response = await authService.refreshToken()
          const { user, token } = response.data
          
          localStorage.setItem(config.auth.tokenKey, token)
          
          set({
            user,
            token,
            isAuthenticated: true,
          })
        } catch (error) {
          // If refresh fails, logout user
          get().logout()
          throw error
        }
      },

      clearError: () => set({ error: null }),
      
      setLoading: (loading: boolean) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
