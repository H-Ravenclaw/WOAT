import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import { useAuthStore } from './stores/authStore'
import { enableMswIfNeeded, bootstrapAuthApp, fetchMe, config } from '@shared'
import './main.scss'

async function startMswIfNeeded() {
  await enableMswIfNeeded(() => import('./mocks/browser'))
}

async function bootstrap() {
  await startMswIfNeeded()
  
  const st = useAuthStore.getState()
  const publicRoutes = ['/login', '/screens/asi', '/dashboard/screens/asi']
  
  // 🔥 Portal 应用逻辑：
  // 1. 验证 Cookie 是否有效（从 Admin 跳转回来时需要保持登录状态）
  // 2. 对于登录页面，可以跳过验证（作为公开路由）
  // 3. 如果 Cookie 有效，设置用户状态；否则清除状态
  
  try {
    // 检查当前路径是否为登录页（公开路由）
    const currentPath = window.location.pathname
    const isLoginPage = currentPath === '/login' || currentPath.startsWith('/login/')
    
    // 使用标准的 bootstrapAuthApp 进行认证初始化
    const ok = await bootstrapAuthApp({
      sessionMode: 'cookie',
      validateOnBoot: config.auth.validateOnBoot,
      // 登录页是公开路由，跳过验证
      publicRoutes,
      fetchMe: async () => {
        try {
          const user = await fetchMe()
          return user
        } catch (error) {
          // 验证失败，清除用户状态
          st.logout()
          throw error
        }
      },
      setUser: (user) => {
        st.setUser(user)
      },
      setInitialized: (initialized) => {
        st.setInitialized(initialized)
      },
    })
    
    // 如果不在登录页且认证失败，确保状态已清除
    const isPublicRoute = publicRoutes.some(route => currentPath.startsWith(route))
    if (!isPublicRoute && !ok) {
      st.logout()
    }
  } catch (error) {
    console.error('❌ Portal 应用启动失败:', error)
    // 即使失败也要标记为已初始化，避免阻塞应用
    st.logout()
    st.setInitialized(true)
  }
  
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
