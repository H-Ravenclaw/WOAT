import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { config, getAdminHomeUrl } from '@shared'
import Experience from '@/ArcaneKit/scenes/Login'
import UI from "./ui"

export default function Login() {
  const { isAuthenticated } = useAuthStore()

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
    // 登录成功后跳转到 Admin 应用首页
    console.log('✅ 登录成功，准备跳转到 Admin...')
    const adminHomeUrl = getAdminHomeUrl()
    console.log('🚀 跳转到:', adminHomeUrl)
    window.location.replace(adminHomeUrl)
  }

  return (
    <>
    <UI onSuccess={onSuccess} />
    <Experience />
    </>
  )
}
