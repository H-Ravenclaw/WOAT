import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import { useAuthStore } from './stores/authStore'
import { enableMswIfNeeded } from '@woat/shared'
import './main.scss'

async function startMswIfNeeded() {
  await enableMswIfNeeded(() => import('./mocks/browser'))
}

async function bootstrap() {
  await startMswIfNeeded()
  
  const st = useAuthStore.getState()
  
  // 🔥 Portal 应用逻辑：
  // 1. 不进行自动认证验证（Portal 只有登录页）
  // 2. 始终清除认证状态
  // 3. 标记为已初始化，让路由处理跳转
  
  try {
    localStorage.removeItem('woat-portal-auth')
  } catch (e) {
    console.error('❌ 清除 localStorage 失败:', e)
  }
  
      st.logout()
      st.setInitialized(true)
  
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <ConfigProvider
        locale={zhCN}
        theme={{
          // algorithm: theme.darkAlgorithm,
        }}
        button={{ autoInsertSpace: false }}
      >
        <App />
      </ConfigProvider>
    </React.StrictMode>
  )
}

bootstrap()
