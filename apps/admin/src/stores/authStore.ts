import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { systemService, type MenuItem } from '@/services/systemService';
import { createAuthBaseSlice, bindAuthTokenSync, type AuthBaseState, type AuthBaseActions } from '@shared/stores/createAuthStoreBase'

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  name?: string;
  avatar?: string;
  permissions?: string[];
}

type AuthCore = AuthBaseState<User> & AuthBaseActions<User>

interface AuthState extends AuthCore {
  menus: MenuItem[];
  permissions: string[];
  initSystem: () => Promise<void>;
  setMenus: (menus: MenuItem[]) => void;
  setPermissions: (permissions: string[]) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, _get) => ({
      ...createAuthBaseSlice<User>(set),
      menus: [],
      permissions: [],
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
        initialized: state.initialized,
        menus: state.menus,
        permissions: state.permissions,
      }),
    }
  )
);

// keep store in sync with token changes (cross-tab/app)
bindAuthTokenSync(useAuthStore)
