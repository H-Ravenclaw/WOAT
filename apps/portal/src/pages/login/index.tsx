import { useMemo, useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { config } from '@shared'
import Experience from '@/ArcaneKit/scenes/Login'
import UI from "./ui"

export default function Login() {
  const { isAuthenticated } = useAuthStore()

  const adminHome = useMemo(() => {
    const ADMIN_BASE_PATH = import.meta.env.VITE_ADMIN_BASE_PATH
    const result = ADMIN_BASE_PATH || '/cm'
    return result
  }, [])

  // Always sanitize: if redirect points back to login, remove it to prevent nesting
  useEffect(() => {
    try {
      const url = new URL(window.location.href)
      const loginPath = new URL(config.auth.loginUrl, window.location.origin).pathname
      // If any query exists on login page, drop it entirely to ensure a clean page
      if (url.search) {
        const clean = `${url.origin}${url.pathname}${url.hash || ''}`
        window.history.replaceState(null, '', clean)
        return
      }
      // Unconditional safeguard: remove redirect if present
      if (url.searchParams.has('redirect')) {
        url.searchParams.delete('redirect')
        window.history.replaceState(null, '', url.toString())
      }
    } catch (error) {
      console.error('Failed to sanitize URL:', error)
    }
  }, [])

  const onSuccess = (_user: any, _token?: string) => {
    // 登录成功后跳转到 Admin 应用
    if (import.meta.env.DEV) {
      const adminUrl = import.meta.env.VITE_ADMIN_URL_DEV
      if (!adminUrl) {
        throw new Error('VITE_ADMIN_URL_DEV environment variable is required in development mode')
      }
      window.location.replace(`${adminUrl.replace(/\/$/, '')}/dashboard`)
    } else {
      // 生产环境中，跳转到 Admin 应用
      window.location.replace('/cm')
    }
  }

  return (
    <>
    <UI onSuccess={onSuccess} />
    <Experience />
    </>
  )
}
