import { useEffect } from 'react'
import { getAdminHomeUrl, fetchMe } from '@woat/shared'
import { useAuthStore } from '@/stores/authStore'
import Experience from '@/ArcaneKit/scenes/Login'
import UI from "./ui"

export default function Login() {
  const isAuthenticated = useAuthStore((s) => !!s.user)
  const initialized = useAuthStore((s) => s.initialized)
  
  // 清理 URL 参数
  useEffect(() => {
    try {
      const url = new URL(window.location.href)
      if (url.search) {
        const clean = `${url.origin}${url.pathname}${url.hash || ''}`
        window.history.replaceState(null, '', clean)
      }
    } catch (error) {
      console.error('Failed to sanitize URL:', error)
    }
  }, [])
  
  // 🔥 如果已登录，跳转到 Admin（或保持当前 Portal 页面）
  useEffect(() => {
    if (initialized && isAuthenticated) {
      // 已登录用户访问登录页，跳转到 Admin
      const adminHomeUrl = getAdminHomeUrl()
      window.location.replace(adminHomeUrl)
    }
  }, [initialized, isAuthenticated])

  const onSuccess = async (_user: any, _token?: string) => {
    // 登录成功后，验证用户信息并跳转到 Admin
    try {
      // 验证 Cookie 是否有效（登录后应该有效）
      await fetchMe()
      const adminHomeUrl = getAdminHomeUrl()
      // 使用 replace 避免返回按钮回到登录页
      window.location.replace(adminHomeUrl)
    } catch (error) {
      console.error('❌ 用户信息验证失败:', error)
      // 验证失败，提示用户
      alert('登录成功但验证失败，请重新登录')
      // 刷新页面重新开始
      window.location.reload()
    }
  }

  return (
    <>
    <UI onSuccess={onSuccess} />
    <Experience />
    </>
  )
}
