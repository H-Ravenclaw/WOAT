import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createAuthBaseSlice, bindAuthTokenSync, type AuthBaseState, type AuthBaseActions } from '@woat/shared'

export interface User {
  id: string
  username: string
  email?: string
  role?: string
  name?: string
  avatar?: string
  permissions?: string[]
}

type AuthState = AuthBaseState<User> & AuthBaseActions<User>

export const useAuthStore = create<AuthState>()(
  persist(
    (set, _get) => ({
      ...createAuthBaseSlice<User>(set),
    }),
    {
      name: 'woat-portal-auth',  // ← 统一使用 'woat-portal-auth'
      partialize: (state) => ({
        user: state.user,
        initialized: state.initialized,
        menus: state.menus,
        permissions: state.permissions,
      }),
    }
  )
)

// Subscribe once to keep store in sync with token changes (cross-tab/app)
bindAuthTokenSync(useAuthStore)
