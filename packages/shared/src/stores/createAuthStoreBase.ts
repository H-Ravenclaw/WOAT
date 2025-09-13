// Cookie-session mode: no local token management

export interface MenuItem {
  id: string
  name: string
  path: string
  icon?: string
  children?: MenuItem[]
  parentId?: string
  sort: number
  type: 'menu' | 'button'
  permission?: string
}

export interface AuthBaseState<TUser = any> {
  user: TUser | null
  token: string | null
  isAuthenticated: boolean
  initialized: boolean
  loading: boolean
  menus: MenuItem[]
  permissions: string[]
}

export interface AuthBaseActions<TUser = any> {
  login: (user: TUser, token?: string) => void
  setToken: (token: string) => void // deprecated in cookie-session; no-op
  logout: () => void
  setUser: (user: TUser | null) => void
  setInitialized: (initialized: boolean) => void
  setLoading: (loading: boolean) => void
  setMenus: (menus: MenuItem[]) => void
  setPermissions: (permissions: string[]) => void
}

export type AuthBaseSlice<TUser = any> = AuthBaseState<TUser> & AuthBaseActions<TUser>

export function createAuthBaseSlice<TUser = any>(set: any): AuthBaseSlice<TUser> {
  return {
    // state
    user: null,
    token: null,
    isAuthenticated: false,
    initialized: false,
    loading: false,
    menus: [],
    permissions: [],

    // actions
    login: (user: TUser, token?: string) => {
      // token is ignored in cookie-session mode
      set({ user, token: token || null, isAuthenticated: true, initialized: true })
    },

    setToken: (token: string) => {
      // deprecated in cookie-session mode; keep state in sync if some legacy call occurs
      set({ token, isAuthenticated: !!token })
    },

    logout: () => {
      set({ user: null, token: null, isAuthenticated: false, initialized: false, menus: [], permissions: [] })
    },

    setUser: (user: TUser | null) => {
      set({ user, isAuthenticated: !!user })
    },

    setInitialized: (initialized: boolean) => set({ initialized }),
    setLoading: (loading: boolean) => set({ loading }),
    setMenus: (menus: MenuItem[]) => set({ menus }),
    setPermissions: (permissions: string[]) => set({ permissions }),
  }
}

// Bind cross-tab token sync to a specific zustand store hook
export function bindAuthTokenSync(_useStore: any) {
  // no-op in cookie-session mode
}
