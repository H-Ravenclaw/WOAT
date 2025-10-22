/**
 * 菜单权限管理 Hook
 * 处理用户菜单权限的获取、缓存和更新
 */

import { useState, useEffect, useCallback } from 'react'
import { message } from 'antd'
import { roleApi } from '../services/api/modules/system'

interface UseMenuPermissionsOptions {
  userId?: string | number
  roleId?: string | number
  autoFetch?: boolean
  onPermissionsLoaded?: (menuIds: number[]) => void
}

interface UseMenuPermissionsReturn {
  menuIds: number[]
  loading: boolean
  error: Error | null
  fetchMenuPermissions: () => Promise<void>
  hasPermission: (menuId: number) => boolean
  hasPermissions: (menuIds: number[]) => boolean
  refreshPermissions: () => Promise<void>
}

/**
 * 菜单权限管理 Hook
 */
export function useMenuPermissions(options: UseMenuPermissionsOptions = {}): UseMenuPermissionsReturn {
  const { userId, roleId, autoFetch = false, onPermissionsLoaded } = options
  const [menuIds, setMenuIds] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // 获取菜单权限
  const fetchMenuPermissions = useCallback(async () => {
    if (!roleId) {
      console.warn('useMenuPermissions: roleId is required')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // 调用角色菜单权限接口
      const response = await roleApi.menus({ id: roleId })
      
      // 处理响应数据
      const data = (response as any)?.data
      const fetchedMenuIds = data?.menuIds || []
      
      // 确保是数字数组
      const normalizedIds = fetchedMenuIds.map((id: string | number) => 
        typeof id === 'string' ? parseInt(id, 10) : id
      )
      
      setMenuIds(normalizedIds)
      
      // 回调通知
      if (onPermissionsLoaded) {
        onPermissionsLoaded(normalizedIds)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取菜单权限失败'
      setError(new Error(errorMessage))
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [roleId, onPermissionsLoaded])

  // 检查单个权限
  const hasPermission = useCallback((menuId: number): boolean => {
    return menuIds.includes(menuId)
  }, [menuIds])

  // 检查多个权限（任一满足即可）
  const hasPermissions = useCallback((checkMenuIds: number[]): boolean => {
    return checkMenuIds.some(id => menuIds.includes(id))
  }, [menuIds])

  // 刷新权限
  const refreshPermissions = useCallback(async () => {
    await fetchMenuPermissions()
  }, [fetchMenuPermissions])

  // 自动获取权限
  useEffect(() => {
    if (autoFetch && roleId) {
      fetchMenuPermissions()
    }
  }, [autoFetch, roleId, fetchMenuPermissions])

  return {
    menuIds,
    loading,
    error,
    fetchMenuPermissions,
    hasPermission,
    hasPermissions,
    refreshPermissions
  }
}

/**
 * 获取当前用户的菜单权限
 * 从 localStorage 或 sessionStorage 中获取缓存的权限数据
 */
export function getCurrentUserMenuIds(): number[] {
  try {
    const authData = localStorage.getItem('woat-admin-auth')
    if (!authData) return []
    
    const auth = JSON.parse(authData)
    const state = auth?.state
    
    // 从用户信息中获取 menuIds
    if (state?.user?.menuIds) {
      return state.user.menuIds
    }
    
    // 从权限列表中提取（如果存储的是权限字符串）
    if (state?.permissions) {
      return state.permissions
        .map((p: string) => parseInt(p, 10))
        .filter((id: number) => !isNaN(id))
    }
    
    return []
  } catch (error) {
    console.error('获取用户菜单权限失败:', error)
    return []
  }
}

/**
 * 设置当前用户的菜单权限
 * 更新 localStorage 中的权限数据
 */
export function setCurrentUserMenuIds(menuIds: number[]): void {
  try {
    const authData = localStorage.getItem('woat-admin-auth')
    if (!authData) return
    
    const auth = JSON.parse(authData)
    if (auth?.state?.user) {
      auth.state.user.menuIds = menuIds
      localStorage.setItem('woat-admin-auth', JSON.stringify(auth))
    }
  } catch (error) {
    console.error('设置用户菜单权限失败:', error)
  }
}
