/**
 * PermissionGate - 权限门禁组件
 * 根据权限控制子组件的显示
 */

import React, { ReactNode } from 'react'
import type { PermissionGateProps } from '../../types/components'

/**
 * 权限检查函数类型
 */
type PermissionChecker = (permission: string | string[]) => boolean

/**
 * 默认权限检查器（总是返回 true）
 */
const defaultChecker: PermissionChecker = () => true

/**
 * 全局权限检查器
 * 可通过 setGlobalPermissionChecker 设置
 */
let globalPermissionChecker: PermissionChecker = defaultChecker

/**
 * 设置全局权限检查器
 * @param checker 权限检查函数
 * 
 * @example
 * ```tsx
 * import { setGlobalPermissionChecker } from '@woat/shared'
 * import { permissionService } from '@woat/shared'
 * 
 * // 在应用初始化时设置
 * setGlobalPermissionChecker((permission) => {
 *   if (Array.isArray(permission)) {
 *     return permissionService.hasAny(...permission)
 *   }
 *   return permissionService.has(permission)
 * })
 * ```
 */
export function setGlobalPermissionChecker(checker: PermissionChecker) {
  globalPermissionChecker = checker
}

/**
 * 重置为默认权限检查器
 */
export function resetGlobalPermissionChecker() {
  globalPermissionChecker = defaultChecker
}

/**
 * PermissionGate 组件
 * 使用 React.memo 优化，避免不必要的重渲染
 * 
 * @example
 * ```tsx
 * // 单个权限
 * <PermissionGate permission="user:create">
 *   <Button>创建用户</Button>
 * </PermissionGate>
 * 
 * // 多个权限（任一满足）
 * <PermissionGate permission={['user:edit', 'user:delete']}>
 *   <Button>操作</Button>
 * </PermissionGate>
 * 
 * // 使用自定义检查器
 * <PermissionGate 
 *   permission="user:edit"
 *   checker={(perm) => myPermissionCheck(perm)}
 * >
 *   <Button>编辑</Button>
 * </PermissionGate>
 * 
 * // 无权限时显示后备内容
 * <PermissionGate 
 *   permission="admin:panel"
 *   fallback={<span>您没有权限访问此功能</span>}
 * >
 *   <AdminPanel />
 * </PermissionGate>
 * 
 * // 条件组合
 * <PermissionGate 
 *   permission={['user:edit', 'user:delete']}
 *   mode="all"  // 需要所有权限
 * >
 *   <Button>编辑和删除</Button>
 * </PermissionGate>
 * ```
 */
const PermissionGateComponent: React.FC<PermissionGateProps> = ({
  children,
  permission,
  checker,
  fallback = null,
  mode = 'any',
  disabled = false,
}) => {
  // 如果禁用权限检查，直接显示子组件
  if (disabled) {
    return <>{children}</>
  }

  // 选择使用哪个权限检查器
  const checkPermission = checker || globalPermissionChecker

  // 执行权限检查
  let hasPermission = false

  if (Array.isArray(permission)) {
    if (mode === 'all') {
      // 需要拥有所有权限
      hasPermission = permission.every(perm => checkPermission(perm))
    } else {
      // 需要拥有任一权限
      hasPermission = permission.some(perm => checkPermission(perm))
    }
  } else if (permission) {
    // 单个权限
    hasPermission = checkPermission(permission)
  } else {
    // 未指定权限，默认通过
    hasPermission = true
  }

  // 根据权限结果渲染
  if (hasPermission) {
    return <>{children}</>
  }

  return <>{fallback}</>
}

/**
 * PermissionGate - 导出 memo 优化版本
 */
export const PermissionGate = React.memo(PermissionGateComponent, (prevProps, nextProps) => {
  // 自定义比较函数
  return (
    prevProps.permission === nextProps.permission &&
    prevProps.mode === nextProps.mode &&
    prevProps.disabled === nextProps.disabled &&
    prevProps.checker === nextProps.checker &&
    prevProps.fallback === nextProps.fallback &&
    prevProps.children === nextProps.children
  )
})

PermissionGate.displayName = 'PermissionGate'

/**
 * usePermissionGate - 权限门禁 Hook
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const hasPermission = usePermissionGate('user:create')
 *   
 *   return hasPermission ? (
 *     <Button>创建用户</Button>
 *   ) : null
 * }
 * ```
 */
export function usePermissionGate(
  permission: string | string[],
  mode: 'any' | 'all' = 'any'
): boolean {
  const checkPermission = globalPermissionChecker

  if (Array.isArray(permission)) {
    if (mode === 'all') {
      return permission.every(perm => checkPermission(perm))
    }
    return permission.some(perm => checkPermission(perm))
  }

  return checkPermission(permission)
}

/**
 * withPermission - 高阶组件，为组件添加权限控制
 * 
 * @example
 * ```tsx
 * const ProtectedButton = withPermission(
 *   Button,
 *   'user:create'
 * )
 * 
 * // 使用
 * <ProtectedButton>创建用户</ProtectedButton>
 * ```
 */
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  permission: string | string[],
  fallback?: ReactNode
) {
  return function PermissionWrappedComponent(props: P) {
    return (
      <PermissionGate permission={permission} fallback={fallback}>
        <Component {...props} />
      </PermissionGate>
    )
  }
}

// 导出类型
export type { PermissionChecker }

