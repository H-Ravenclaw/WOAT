import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

import App from './App'
import '@/styles/main.scss'
import { LinkViewProvider } from '@shared/contexts/LinkViewContext'
import { bootstrapAuthApp, enableMswIfNeeded } from '@shared'
import { useAuthStore } from './stores/authStore'
import { systemService } from './services/systemService'

// Configure dayjs
dayjs.locale('zh-cn')

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

async function startMswIfNeeded() {
  await enableMswIfNeeded(() => import('./mocks/browser'))
}

async function bootstrap() {
  await startMswIfNeeded()
  // Cookie-session mode: skip token gate and validate user via /core/admin/detail on boot
  const shouldValidate = (import.meta as any).env?.VITE_AUTH_VALIDATE_ON_BOOT === 'true'
  const ok = await bootstrapAuthApp({
    sessionMode: 'cookie',
    validateOnBoot: shouldValidate,
    fetchMe: async () => systemService.getUserInfo(),
    setUser: (u: any) => useAuthStore.getState().setUser(u),
    setInitialized: (b: boolean) => useAuthStore.getState().setInitialized(b),
    publicRoutes: ['/demo'],
  })
  if (!ok) return
  // 初始化菜单与权限（对齐 demo 的接口：/core/menu/bars 与 /core/menu/permissions）
  try {
    const [menus, permissions] = await Promise.all([
      systemService.getMenus(),
      systemService.getPermissions(),
    ])
    useAuthStore.getState().setMenus(menus)
    useAuthStore.getState().setPermissions(permissions)
  } catch (e) {
    // 若拉取菜单/权限失败，不阻塞应用渲染（可回退到默认菜单）
    // eslint-disable-next-line no-console
    console.warn('Fetching menus/permissions failed:', e)
  }
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <ConfigProvider
          locale={zhCN}
          theme={{
            token: {
              colorPrimary: '#1890ff',
              borderRadius: 6,
            },
          }}
          button={{ autoInsertSpace: false }}
        >
          <LinkViewProvider>
            <App />
          </LinkViewProvider>
        </ConfigProvider>
      </QueryClientProvider>
    </React.StrictMode>
  )
}

bootstrap()

