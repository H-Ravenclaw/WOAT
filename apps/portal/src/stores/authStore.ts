import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createAuthBaseSlice, bindAuthTokenSync, type AuthBaseState, type AuthBaseActions } from '@shared/stores/createAuthStoreBase'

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
      name: 'portal-auth-storage',
      // Only persist user and initialized flag; token/isAuthenticated derive from localStorage
      partialize: (state) => ({
        user: state.user,
        initialized: state.initialized,
      }),
    }
  )
)

// Subscribe once to keep store in sync with token changes (cross-tab/app)
bindAuthTokenSync(useAuthStore)
