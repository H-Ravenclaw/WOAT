/**
 * 权限Hook
 */

import { useContext } from 'react'
import { usePermission as usePermissionContext } from '../contexts'
import { permissionService } from '../services/permission'

// 重新导出上下文中的usePermission
export { usePermission } from '../contexts'

// 额外的权限相关hooks
export function useHasPermission(permission: string | string[]): boolean {
  const permissionCheck = usePermissionContext()
  
  if (Array.isArray(permission)) {
    return permissionCheck.hasAny(...permission)
  }
  
  return permissionCheck.has(permission)
}

export function useHasRole(role: string | string[]): boolean {
  const permissionCheck = usePermissionContext()
  
  if (Array.isArray(role)) {
    return permissionCheck.hasAnyRole(...role)
  }
  
  return permissionCheck.hasRole(role)
}

export function useIsAdmin(): boolean {
  return permissionService.isAdmin()
}
