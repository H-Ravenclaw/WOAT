import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { useAuthStore } from './stores/authStore'
import { bootstrapAuthApp } from '@shared'
import { fetchMe } from '@shared'
import { enableMswIfNeeded } from '@shared'
import './styles/global.scss'

async function startMswIfNeeded() {
  await enableMswIfNeeded(() => import('./mocks/browser'))
}

// Use shared storage sync helper

async function bootstrap() {
  await startMswIfNeeded()
  const shouldValidate = import.meta.env.VITE_AUTH_VALIDATE_ON_BOOT === 'true'
  const st = useAuthStore.getState()
  // Cookie-session: validate session by fetching current user
  const doFetchMe = async () => fetchMe()
  const ok = await bootstrapAuthApp({
    validateOnBoot: shouldValidate,
    publicRoutes: ['/login', '/sdf'],
    setUser: st.setUser,
    setInitialized: st.setInitialized,
    fetchMe: doFetchMe,
    sessionMode: 'cookie',
  })
  if (!ok) return
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
}

bootstrap()
