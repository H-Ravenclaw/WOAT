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

// Use shared storage sync helper

async function bootstrap() {
  await startMswIfNeeded()
  // Pre-render auth guard (admin uses portal login); no validate-on-boot here
  const ok = await bootstrapAuthApp({ validateOnBoot: false })
  if (!ok) return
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

