/**
 * 权限控制Hook
 * 提供权限检查的便捷方法
 */

import { useMemo } from 'react'

// ===================================
// Hook接口
// ===================================

export interface UsePermissionOptions {
  userPermissions?: string[]
  userRoles?: string[]
}

export interface PermissionResult {
  hasPermission: (permission: string | string[], operator?: 'and' | 'or') => boolean
  hasRole: (role: string | string[], operator?: 'and' | 'or') => boolean
  hasAnyPermission: (permissions: string[]) => boolean
  hasAllPermissions: (permissions: string[]) => boolean
  isSuperAdmin: boolean
}

// ===================================
// Hook实现
// ===================================

export function usePermission(options: UsePermissionOptions = {}): PermissionResult {
  const { userPermissions = [], userRoles = [] } = options

  // ===================================
  // 权限检查方法
  // ===================================

  const hasPermission = useMemo(() => {
    return (permission: string | string[], operator: 'and' | 'or' = 'or'): boolean => {
      // 超级管理员权限
      if (userPermissions.includes('*')) return true
      
      const permArray = Array.isArray(permission) ? permission : [permission]
      
      if (operator === 'and') {
        return permArray.every(perm => userPermissions.includes(perm))
      } else {
        return permArray.some(perm => userPermissions.includes(perm))
      }
    }
  }, [userPermissions])

  const hasRole = useMemo(() => {
    return (role: string | string[], operator: 'and' | 'or' = 'or'): boolean => {
      const roleArray = Array.isArray(role) ? role : [role]
      
      if (operator === 'and') {
        return roleArray.every(r => userRoles.includes(r))
      } else {
        return roleArray.some(r => userRoles.includes(r))
      }
    }
  }, [userRoles])

  const hasAnyPermission = useMemo(() => {
    return (permissions: string[]): boolean => hasPermission(permissions, 'or')
  }, [hasPermission])

  const hasAllPermissions = useMemo(() => {
    return (permissions: string[]): boolean => hasPermission(permissions, 'and')
  }, [hasPermission])

  const isSuperAdmin = useMemo(() => {
    return userPermissions.includes('*') || userRoles.includes('super_admin')
  }, [userPermissions, userRoles])

  return {
    hasPermission,
    hasRole,
    hasAnyPermission,
    hasAllPermissions,
    isSuperAdmin
  }
}

export default usePermission

