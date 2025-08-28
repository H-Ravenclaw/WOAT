import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { fetchMe } from '@shared'
import { useAuthStore } from './stores/authStore'
import { bootstrapAuthApp } from '@shared'
import { enableMswIfNeeded } from '@shared'

async function startMswIfNeeded() {
  await enableMswIfNeeded(() => import('./mocks/browser'))
}

// Use shared storage sync helper

async function bootstrap() {
  await startMswIfNeeded()
  const shouldValidate = import.meta.env.VITE_AUTH_VALIDATE_ON_BOOT === 'true'
  const st = useAuthStore.getState()
  const ok = await bootstrapAuthApp({
    validateOnBoot: shouldValidate,
    fetchMe,
    setUser: st.setUser,
    setInitialized: st.setInitialized,
  })
  if (!ok) return
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
}

bootstrap()
