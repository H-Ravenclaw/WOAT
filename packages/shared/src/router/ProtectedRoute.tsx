import React from 'react'
import { Navigate } from 'react-router-dom'
import { config } from '../config'

export interface ProtectedRouteProps {
  children: React.ReactElement
  loginPath?: string
  isAuthenticated?: boolean
  // When using cookie-session with validate-on-boot, pass initialized flag
  isReady?: boolean
  // Optional pending element to render while not ready
  pending?: React.ReactElement | null
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, loginPath, isAuthenticated: isAuthenticatedOverride, isReady, pending = null }) => {
  // Cookie-session: rely on caller-provided isAuthenticated. If not provided, treat as unauthenticated by default.
  const isAuthenticated = !!isAuthenticatedOverride

  // If app is not ready (e.g., still validating session), show pending
  if (isReady === false) {
    return pending ?? null
  }

  if (!isAuthenticated) {
    const base = loginPath || config.auth.loginUrl || '/login'
    // Use only the pathname for in-app navigation (loginUrl may be absolute)
    let toPath = '/login'
    try {
      toPath = new URL(base, window.location.origin).pathname || '/login'
    } catch { toPath = '/login' }
    return <Navigate to={toPath} replace />
  }

  return children
}
