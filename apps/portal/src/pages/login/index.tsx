import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { config, getAdminHomeUrl } from '@woat/shared'
import Experience from '@/ArcaneKit/scenes/Login'
import UI from "./ui"

export default function Login() {
  const { isAuthenticated, initialized } = useAuthStore()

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

  // 🔥 核心修复：如果用户已登录，自动跳转到 Admin
  useEffect(() => {
    if (initialized && isAuthenticated) {
      console.log('✅ 用户已登录，自动跳转到 Admin...')
      try {
        const adminHomeUrl = getAdminHomeUrl()
        console.log('🚀 跳转到:', adminHomeUrl)
        // 使用 replace 避免返回按钮回到登录页
        window.location.replace(adminHomeUrl)
      } catch (error) {
        console.error('❌ 跳转到 Admin 失败:', error)
        // 🔥 简化：发生异常时直接提示用户，不再有备用方案
        // 因为 getAdminHomeUrl() 本身就已经是最可靠的配置
        console.error('🔄 Admin URL 配置可能有误，请检查环境变量配置')
        alert('跳转失败，请联系管理员检查系统配置')
      }
    }
  }, [initialized, isAuthenticated])

  const onSuccess = (_user: any, _token?: string) => {
    // 登录成功后跳转到 Admin 应用首页
    console.log('✅ 登录成功，准备跳转到 Admin...')
    try {
      const adminHomeUrl = getAdminHomeUrl()
      console.log('🚀 跳转到:', adminHomeUrl)
      // 使用 replace 避免返回按钮回到登录页
      window.location.replace(adminHomeUrl)
    } catch (error) {
      console.error('❌ 获取 Admin URL 失败:', error)
      // 🔥 简化：发生异常时直接提示用户，不再有备用方案
      // 因为 getAdminHomeUrl() 本身就已经是最可靠的配置
      console.error('🔄 Admin URL 配置可能有误，请检查环境变量配置')
      alert('登录成功但跳转失败，请联系管理员检查系统配置')
    }
  }

  return (
    <>
    <UI onSuccess={onSuccess} />
    <Experience />
    </>
  )
}
