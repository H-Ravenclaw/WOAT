/**
 * 权限控制组件
 * 设计模式：门面模式 - 统一的权限检查入口
 */

import React, { ReactNode } from 'react'

// ===================================
// 组件Props
// ===================================

export interface PermissionGateProps {
  /** 需要的权限 */
  permission?: string | string[]
  
  /** 当前用户权限 */
  userPermissions?: string[]
  
  /** 角色检查 */
  role?: string | string[]
  
  /** 当前用户角色 */
  userRoles?: string[]
  
  /** 子元素 */
  children: ReactNode
  
  /** 无权限时的替代组件 */
  fallback?: ReactNode
  
  /** 逻辑运算符 */
  operator?: 'and' | 'or'
}

// ===================================
// 权限检查逻辑
// ===================================

const checkPermission = (
  required: string | string[] | undefined,
  userPermissions: string[] = [],
  operator: 'and' | 'or' = 'or'
): boolean => {
  if (!required) return true
  
  // 超级管理员权限
  if (userPermissions.includes('*')) return true
  
  const requiredArray = Array.isArray(required) ? required : [required]
  
  if (operator === 'and') {
    // 需要所有权限
    return requiredArray.every(perm => userPermissions.includes(perm))
  } else {
    // 只需要其中一个权限
    return requiredArray.some(perm => userPermissions.includes(perm))
  }
}

// ===================================
// 组件实现
// ===================================

export const PermissionGate: React.FC<PermissionGateProps> = ({
  permission,
  userPermissions = [],
  role,
  userRoles = [],
  children,
  fallback = null,
  operator = 'or'
}) => {
  // 检查权限
  const hasPermission = checkPermission(permission, userPermissions, operator)
  
  // 检查角色
  const hasRole = checkPermission(role, userRoles, operator)
  
  // 需要同时满足权限和角色检查
  const hasAccess = hasPermission && hasRole
  
  return hasAccess ? <>{children}</> : <>{fallback}</>
}

export default PermissionGate

