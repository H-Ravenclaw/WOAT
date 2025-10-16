import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import { useAuthStore } from './stores/authStore'
import { bootstrapAuthApp } from '@woat/shared'
import { fetchMe } from '@woat/shared'
import { enableMswIfNeeded } from '@woat/shared'
import './styles/global.scss'

async function startMswIfNeeded() {
  await enableMswIfNeeded(() => import('./mocks/browser'))
}

async function bootstrap() {
  await startMswIfNeeded()
  const shouldValidate = import.meta.env.VITE_AUTH_VALIDATE_ON_BOOT
  
  const st = useAuthStore.getState()
  
  const doFetchMe = async () => {
    try {
      const result = await fetchMe()
      return result
    } catch (error) {
      st.logout()
      throw error
    }
  }
  
  try {
    const ok = await bootstrapAuthApp({
      validateOnBoot: shouldValidate === 'true',
      publicRoutes: ['/login', '/sdf'],
      setUser: (user) => {
        st.setUser(user)
      },
      setInitialized: (initialized) => {
        st.setInitialized(initialized)
      },
      fetchMe: doFetchMe,
      sessionMode: 'cookie',
    })
    
    if (!ok) {
      return
    }
  } catch (error) {
    st.logout()
    st.setInitialized(true)
  }
  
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
