import React, { useEffect, useMemo, useState } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { login as loginApi } from '@shared'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const login = useAuthStore((s) => s.login)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  const redirect = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('redirect') || '/'
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      // Already logged in, go to target
      window.location.replace(redirect)
    }
  }, [isAuthenticated, redirect])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const useReal = import.meta.env.VITE_AUTH_USE_REAL === 'true'
      if (useReal) {
        const res = await loginApi({ username, password })
        login(res.user as any, res.token)
      } else {
        // Fallback: simulated login
        const fakeUser = { id: '1', username }
        const fakeToken = 'demo-token'
        login(fakeUser as any, fakeToken)
      }
      window.location.replace(redirect)
    } catch (e: any) {
      alert(e?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '80px auto', padding: 24, border: '1px solid #eee', borderRadius: 8 }}>
      <h2 style={{ marginBottom: 16 }}>Login</h2>
      <form onSubmit={onSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>Username</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%' }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%' }} />
        </div>
        <button disabled={loading} style={{ width: '100%', padding: 8 }}>{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <p style={{ color: '#667085', marginTop: 8, fontSize: 12 }}>You will be redirected to: {redirect}</p>
    </div>
  )
}
