import { useEffect, useMemo } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { config } from '@shared'
import Experience from '@/ArcaneKit/scenes/Login'
import UI from "./ui"

export default function Login() {
  const { isAuthenticated } = useAuthStore()

  const adminHome = useMemo(() => {
    const ADMIN_BASE_PATH = import.meta.env.VITE_ADMIN_BASE_PATH
    return ADMIN_BASE_PATH || '/cm'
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

  useEffect(() => {
    // Only redirect if we're on the login page AND authenticated
    // Don't redirect if user is navigating to other portal pages
    const loginPath = new URL(config.auth.loginUrl, window.location.origin).pathname
    if (isAuthenticated && window.location.pathname === loginPath) {
      // Already logged in, go to target (cookie-session: no token hash)
      try {
        const url = new URL(adminHome, window.location.href)
        url.hash = ''
        window.location.replace(url.toString())
      } catch (error) {
        console.error('Failed to redirect to admin home:', error)
        window.location.replace(adminHome)
      }
    }
  }, [isAuthenticated, adminHome])

  const onSuccess = (_user: any, _token?: string) => {
    try {
      const url = new URL(adminHome, window.location.href)
      window.location.replace(url.href)
    } catch (error) {
      console.error('Failed to redirect after login:', error)
      window.location.replace(adminHome)
    }
  }

  return (
    <>
    <UI onSuccess={onSuccess} />
    <Experience />
    </>
  )
}
