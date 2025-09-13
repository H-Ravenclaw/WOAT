import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import { useAuthStore } from './stores/authStore'
import { bootstrapAuthApp, config } from '@shared'
import { fetchMe } from '@shared'
import { enableMswIfNeeded } from '@shared'
import './styles/global.scss'

async function startMswIfNeeded() {
  await enableMswIfNeeded(() => import('./mocks/browser'))
}

async function bootstrap() {
  await startMswIfNeeded()
  const shouldValidate = import.meta.env.VITE_AUTH_VALIDATE_ON_BOOT === 'true'
  
  const st = useAuthStore.getState()
  
  const doFetchMe = async () => {
    try {
      const result = await fetchMe()
      return result
    } catch (error) {
      // 清除认证状态
      st.logout()
      throw error
    }
  }
  
  const isReturningFromExternal = !!(document.referrer && !document.referrer.includes(window.location.origin))
  
  const forceValidate = shouldValidate || isReturningFromExternal
  
  try {
    const ok = await bootstrapAuthApp({
      validateOnBoot: forceValidate,
      publicRoutes: [config.auth.loginUrl, '/sdf'],
      setUser: (user) => {
        st.setUser(user)
      },
      setInitialized: (initialized) => {
        st.setInitialized(initialized)
      },
      fetchMe: doFetchMe,
      sessionMode: 'cookie',
    })
    
    if (!forceValidate) {
      try {
        const user = await doFetchMe()
        st.setUser(user)
      } catch (error) {
        // 认证失败，清除状态
        st.logout()
        if (!window.location.pathname.includes(config.auth.loginUrl)) {
          window.location.replace(config.auth.loginUrl)
          return
        }
      } finally {
        // 确保 initialized 状态总是被设置
        st.setInitialized(true)
      }
    }
    
    if (!ok) {
      return
    }
  } catch (error) {
    // 任何认证错误都确保设置 initialized 状态
    st.logout()
    st.setInitialized(true)
    if (!window.location.pathname.includes(config.auth.loginUrl)) {
      window.location.replace(config.auth.loginUrl)
      return
    }
  }
  
  const finalState = useAuthStore.getState()
  
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <ConfigProvider
        locale={zhCN}
        theme={{
          algorithm: theme.darkAlgorithm,
        }}
        button={{ autoInsertSpace: false }}
      >
        <App />
      </ConfigProvider>
    </React.StrictMode>
  )
}

bootstrap()
