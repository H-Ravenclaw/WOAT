import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { logoutAndRedirect } from '@shared'

export const useAppInit = () => {
  const { token, initialized, loading, initSystem } = useAuthStore();

  useEffect(() => {
    // 如果有 token 但未初始化，则进行系统初始化
    if (token && !initialized && !loading) {
      initSystem().catch((error) => {
        console.error('App initialization failed:', error);
        // 如果初始化失败，可能是 token 过期，清除认证状态并统一跳转登录
        useAuthStore.getState().logout();
        logoutAndRedirect();
      });
    }
  }, [token, initialized, loading, initSystem]);

  return {
    isInitialized: initialized,
    isLoading: loading,
  };
};
