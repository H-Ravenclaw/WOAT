/**
 * 权限按钮组件
 * 根据用户权限控制按钮的显示/隐藏
 */

import React from 'react'
import { Button } from 'antd'
import type { ButtonProps } from 'antd'
import { useAuthStore } from '@/services/store/authStore'
import { hasActionPermission } from '@/components/layouts/menuMapping'

interface PermissionButtonProps extends ButtonProps {
  permission: string  // 权限标识，如 'users:add', 'roles:edit' 等
  showDisabled?: boolean  // 是否显示禁用按钮，默认为 false
  disabledTooltip?: string  // 禁用按钮提示，默认为 '没有权限'
  fallback?: React.ReactNode  // 无权限时显示的内容，默认为 null（隐藏）
}

export const PermissionButton: React.FC<PermissionButtonProps> = ({
  permission,
  showDisabled = false,
  disabledTooltip = '没有权限',
  fallback = null,
  children,
  ...buttonProps
}) => {
  const { authMap } = useAuthStore()
  
  // 检查是否有权限
  const hasPermission = hasActionPermission(permission, authMap)
  
  // 如果没有权限
  if (!hasPermission) {
    if (showDisabled) {
      return (
        <Button {...buttonProps} disabled title={disabledTooltip}>
          {children}
        </Button>
      )
    } else {
      return fallback as React.ReactElement || null
    }
  }
  
  // 有权限则显示按钮
  return (
    <Button {...buttonProps}>
      {children}
    </Button>
  )
}

/**
 * 权限容器组件
 * 根据用户权限控制内容的显示/隐藏
 */
interface PermissionWrapperProps {
  permissions: string | string[]  // 权限标识，支持单个或多个
  requireAll?: boolean  // 多个权限时是否需要全部满足，默认为 false（任一满足即可）
  fallback?: React.ReactNode  // 无权限时显示的内容
  children: React.ReactNode
}

export const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
  permissions,
  requireAll = false,
  fallback = null,
  children
}) => {
  const { authMap } = useAuthStore()
  
  // 向后兼容：如果用户没有 authMap（未配置权限），默认显示所有内容
  if (!authMap) {
    return <>{children}</>
  }
  
  // 转换为数组
  const permissionsArray = Array.isArray(permissions) ? permissions : [permissions]
  
  // 检查权限
  const hasPermission = requireAll
    ? permissionsArray.every(p => hasActionPermission(p, authMap))
    : permissionsArray.some(p => hasActionPermission(p, authMap))
  
  return hasPermission ? <>{children}</> : <>{fallback}</>
}
