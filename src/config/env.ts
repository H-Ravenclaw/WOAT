interface EnvConfig {
  api: {
    baseURL: string
    timeout: number
  }
  auth: {
    loginUrl: string
    tokenKey: string
  }
  app: {
    title: string
    version: string
  }
  dev: {
    enableDevTools: boolean
    mockApi: boolean
  }
}

const config: EnvConfig = {
  api: {
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
    timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 20000,
  },
  auth: {
    loginUrl: import.meta.env.VITE_LOGIN_URL || '/login',
    tokenKey: import.meta.env.VITE_TOKEN_KEY || 'access_token',
  },
  app: {
    title: import.meta.env.VITE_APP_TITLE || 'IoT Management System',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
  },
  dev: {
    enableDevTools: import.meta.env.VITE_DEV_TOOLS === 'true',
    mockApi: import.meta.env.VITE_MOCK_API === 'true',
  },
}

export default config
