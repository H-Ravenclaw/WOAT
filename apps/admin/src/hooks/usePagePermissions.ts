/**
 * 页面权限 Hook
 * 基于当前页面路径和用户权限，返回页面相关的操作权限
 * 使用后端权限字符串映射表进行权限判断
 */

import { useLocation } from 'react-router-dom'
import { useAuthStore } from '@/services/store/authStore'
import { hasActionPermission } from '@/config/menuMapping'

interface PagePermissions {
  canAdd: boolean
  canEdit: boolean
  canDelete: boolean
  canView: boolean
  canImport: boolean
  canExport: boolean
  canAssignRole: boolean
  canAssignMenu: boolean
  canAssignData: boolean
}

/**
 * 根据页面路径获取权限前缀
 */
function getPermissionPrefix(pathname: string): string | null {
  if (pathname.includes('/system/users')) return 'users'
  if (pathname.includes('/system/roles')) return 'roles'
  if (pathname.includes('/system/orgs')) return 'orgs'
  if (pathname.includes('/iot/products')) return 'products'
  if (pathname.includes('/iot/devices')) return 'devices'
  if (pathname.includes('/alarm/config')) return 'alarm-config'
  return null
}

/**
 * 获取当前页面的权限
 */
export function usePagePermissions(): PagePermissions {
  const location = useLocation()
  const { authMap } = useAuthStore()
  
  // 获取权限前缀
  const prefix = getPermissionPrefix(location.pathname)
  
  // 如果没有找到对应的权限前缀，返回所有权限（向后兼容）
  if (!prefix) {
    return {
      canAdd: true,
      canEdit: true,
      canDelete: true,
      canView: true,
      canImport: true,
      canExport: true,
      canAssignRole: true,
      canAssignMenu: true,
      canAssignData: true
    }
  }
  
  // 检查各项权限
  return {
    canAdd: hasActionPermission(`${prefix}:add`, authMap),
    canEdit: hasActionPermission(`${prefix}:edit`, authMap),
    canDelete: hasActionPermission(`${prefix}:delete`, authMap),
    canView: hasActionPermission(`${prefix}:view`, authMap),
    canImport: hasActionPermission(`${prefix}:import`, authMap),
    canExport: hasActionPermission(`${prefix}:export`, authMap),
    canAssignRole: hasActionPermission(`${prefix}:assign-role`, authMap),
    canAssignMenu: hasActionPermission(`${prefix}:assign-menu`, authMap),
    canAssignData: hasActionPermission(`${prefix}:assign-data`, authMap)
  }
}

/**
 * 检查单个权限
 */
export function useHasPermission(permission: string): boolean {
  const { authMap } = useAuthStore()
  return hasActionPermission(permission, authMap)
}
