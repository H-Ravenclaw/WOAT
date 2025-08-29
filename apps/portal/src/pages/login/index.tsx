import { useEffect, useMemo } from 'react'
import { useAuthStore } from '@/stores/authStore'
import Experience from '@/ArcaneKit/scenes/Login'
import UI from "@/ArcaneKit/ui/Login/"

export default function Login() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  // const logout = useAuthStore((s) => s.logout)

  // Determine admin homepage per environment
  const adminHome = useMemo(() => {
    const ENV: any = (import.meta as any).env || {}
    const ADMIN_URL_DEV = ENV.VITE_ADMIN_URL_DEV as string | undefined
    const ADMIN_BASE_PATH = ENV.VITE_ADMIN_BASE_PATH as string | undefined
    if (ENV.DEV) {
      if (ADMIN_URL_DEV) return ADMIN_URL_DEV
      const { protocol, hostname } = window.location
      return `${protocol}//${hostname}:5173/`
    }
    return ADMIN_BASE_PATH || '/cm'
  }, [])

  // Always sanitize: if redirect points back to /login, remove it to prevent nesting
  useEffect(() => {
    try {
      const url = new URL(window.location.href)
      // If any query exists on /login, drop it entirely to ensure a clean page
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
    } catch (_e) { /* ignore URL sanitize error */ }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      // Already logged in, go to target (cookie-session: no token hash)
      try {
        const url = new URL(adminHome, window.location.href)
        url.hash = ''
        window.location.replace(url.toString())
      } catch {
        window.location.replace(adminHome)
      }
    }
  }, [isAuthenticated, adminHome])

  return (
    <>
    <UI onSuccess={(_user, _token) => {
      // Cookie-session: no hash needed
      const url = new URL(adminHome, window.location.href)
      url.hash = ''
      window.location.replace(url.toString())
    }} />
    <Experience />
      
      {/*
      <h2 style={{ marginBottom: 16 }}>Login</h2>
      <form onSubmit={onSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>Username</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%' }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%" }} />
        </div>
        <button disabled={loading} style={{ width: '100%', padding: 8 }}>{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <p style={{ color: '#667085', marginTop: 8, fontSize: 12 }}>You will be redirected to: {redirect}</p>
      */}
    </>
  )
}
