import { create } from 'zustand'
import { persist } from 'zustand/middleware'
// import { UserInfo, MenuInfo, PermissionInfo } from '../types'
import { APP_CONSTANTS } from '@shared/config'
import { systemService, type MenuItem } from '@/services/systemService';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  name?: string;
  avatar?: string;
  permissions?: string[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  initialized: boolean;
  loading: boolean;
  menus: MenuItem[];
  permissions: string[];
  login: (user: User, token: string) => void;
  setToken: (token: string) => void;
  logout: () => void;
  setUser: (user: User | null) => void;
  setInitialized: (initialized: boolean) => void;
  setLoading: (loading: boolean) => void;
  initSystem: () => Promise<void>;
  setMenus: (menus: MenuItem[]) => void;
  setPermissions: (permissions: string[]) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, _get) => ({
      // State
      user: null,
      token: typeof localStorage !== 'undefined' ? localStorage.getItem(APP_CONSTANTS.ACCESS_TOKEN) : null,
      isAuthenticated: false,
      initialized: false,
      loading: false,
      menus: [],
      permissions: [],

      // Actions
      login: (user: User, token: string) => {
        localStorage.setItem(APP_CONSTANTS.ACCESS_TOKEN, token);
        set({
          user,
          token,
          isAuthenticated: true,
          initialized: true,
        });
      },
      
      setToken: (token: string) => {
        localStorage.setItem(APP_CONSTANTS.ACCESS_TOKEN, token);
        set({
          token,
          isAuthenticated: true,
        });
      },
      
      logout: () => {
        localStorage.removeItem(APP_CONSTANTS.ACCESS_TOKEN);
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          initialized: false,
          menus: [],
          permissions: [],
        });
      },
      
      setUser: (user: User | null) => set({ user }),
      setInitialized: (initialized: boolean) => set({ initialized }),
      setLoading: (loading: boolean) => set({ loading }),
      setMenus: (menus: MenuItem[]) => set({ menus }),
      setPermissions: (permissions: string[]) => set({ permissions }),
      
      initSystem: async () => {
        try {
          set({ loading: true });
          const { user, menus, permissions } = await systemService.initSystem();
          set({
            user,
            menus,
            permissions,
            initialized: true,
            loading: false,
          });
        } catch (error) {
          console.error('System initialization failed:', error);
          set({ loading: false });
          throw error;
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        initialized: state.initialized,
        menus: state.menus,
        permissions: state.permissions,
      }),
    }
  )
);
