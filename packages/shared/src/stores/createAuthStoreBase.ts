import { getToken as sharedGetToken, setToken as sharedSetToken, clearToken as sharedClearToken, onTokenChange } from '../core/auth'

export interface AuthBaseState<TUser = any> {
  user: TUser | null
  token: string | null
  isAuthenticated: boolean
  initialized: boolean
  loading: boolean
}

export interface AuthBaseActions<TUser = any> {
  login: (user: TUser, token: string) => void
  setToken: (token: string) => void
  logout: () => void
  setUser: (user: TUser | null) => void
  setInitialized: (initialized: boolean) => void
  setLoading: (loading: boolean) => void
}

export type AuthBaseSlice<TUser = any> = AuthBaseState<TUser> & AuthBaseActions<TUser>

export function createAuthBaseSlice<TUser = any>(set: any): AuthBaseSlice<TUser> {
  return {
    // state
    user: null,
    token: sharedGetToken(),
    isAuthenticated: !!sharedGetToken(),
    initialized: false,
    loading: false,

    // actions
    login: (user: TUser, token: string) => {
      sharedSetToken(token)
      set({ user, token, isAuthenticated: true, initialized: true })
    },

    setToken: (token: string) => {
      sharedSetToken(token)
      set({ token, isAuthenticated: true })
    },

    logout: () => {
      sharedClearToken()
      set({ user: null, token: null, isAuthenticated: false, initialized: false })
    },

    setUser: (user: TUser | null) => set({ user }),
    setInitialized: (initialized: boolean) => set({ initialized }),
    setLoading: (loading: boolean) => set({ loading }),
  }
}

// Bind cross-tab token sync to a specific zustand store hook
export function bindAuthTokenSync(useStore: any) {
  try {
    onTokenChange((newToken) => {
      const { setState, getState } = useStore as any
      if (newToken) {
        setState({ token: newToken, isAuthenticated: true })
        if (!getState().initialized) setState({ initialized: true })
      } else {
        setState({ token: null, isAuthenticated: false, user: null, initialized: false })
      }
    })
  } catch {}
}
