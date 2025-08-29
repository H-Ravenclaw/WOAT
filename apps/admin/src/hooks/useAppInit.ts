import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { logout as apiLogout } from '@shared'

export const useAppInit = () => {
  const { initialized, loading, initSystem } = useAuthStore();

  useEffect(() => {
    // Cookie 会话：无需 token gate。未初始化则进行系统初始化。
    if (!initialized && !loading) {
      initSystem().catch((error) => {
        console.error('App initialization failed:', error);
        // 初始化失败（未登录或会话失效）：清状态并跳转登录
        useAuthStore.getState().logout();
        apiLogout();
      });
    }
  }, [initialized, loading, initSystem]);

  return {
    isInitialized: initialized,
    isLoading: loading,
  };
};
