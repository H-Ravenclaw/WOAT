/**
 * 认证Hook
 */

import { useContext } from 'react'
import { useAuth as useAuthContext } from '../contexts'

// 重新导出上下文中的useAuth
export { useAuth } from '../contexts'

// 额外的认证相关hooks
export function useIsAuthenticated(): boolean {
  const auth = useAuthContext()
  return auth.isAuthenticated
}

export function useCurrentUser() {
  const auth = useAuthContext()
  return auth.user
}
