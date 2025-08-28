import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { APP_CONSTANTS, config } from '../config'

export interface ProtectedRouteProps {
  children: React.ReactElement
  loginPath?: string
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, loginPath }) => {
  const location = useLocation()
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem(APP_CONSTANTS.ACCESS_TOKEN) : null
  const isAuthenticated = !!token

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    const base = loginPath || config.auth.loginUrl || '/login'
    return <Navigate to={`${base}?redirect=${redirect}`} replace />
  }

  return children
}
