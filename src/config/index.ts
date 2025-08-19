// 环境变量配置管理
interface Config {
  api: {
    baseURL: string;
    timeout: number;
  };
  auth: {
    tokenKey: string;
    loginUrl: string;
  };
  app: {
    title: string;
    version: string;
  };
  dev: {
    devTools: boolean;
    mockApi: boolean;
  };
}

export const config: Config = {
  api: {
    baseURL: (import.meta as any).env.VITE_API_BASE_URL || '/api',
    timeout: Number((import.meta as any).env.VITE_API_TIMEOUT) || 10000,
  },
  auth: {
    tokenKey: (import.meta as any).env.VITE_TOKEN_KEY || 'iot_access_token',
    loginUrl: (import.meta as any).env.VITE_LOGIN_URL || '/login',
  },
  app: {
    title: (import.meta as any).env.VITE_APP_TITLE || 'IoT Management System',
    version: (import.meta as any).env.VITE_APP_VERSION || '1.0.0',
  },
  dev: {
    devTools: (import.meta as any).env.VITE_DEV_TOOLS === 'true',
    mockApi: (import.meta as any).env.VITE_MOCK_API === 'true',
  },
};

export default config;
