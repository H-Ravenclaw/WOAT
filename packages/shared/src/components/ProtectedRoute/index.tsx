/**
 * 受保护路由组件
 * 用于保护需要认证的路由
 */

import React from 'react'
import { Navigate } from 'react-router-dom'
import { PageLoading } from '../PageLoading'

export interface ProtectedRouteProps {
  /** 子组件 */
  children: React.ReactNode
  /** 是否已认证 */
  isAuthenticated: boolean
  /** 是否已准备好（初始化完成） */
  isReady?: boolean
  /** 加载时显示的组件 */
  pending?: React.ReactNode
  /** 重定向路径（未认证时） */
  redirectTo?: string
}

/**
 * 受保护的路由组件
 * 
 * 使用示例：
 * ```tsx
 * <Route element={
 *   <ProtectedRoute 
 *     isAuthenticated={!!user} 
 *     isReady={initialized}
 *   >
 *     <AppLayout />
 *   </ProtectedRoute>
 * }>
 *   <Route path="/dashboard" element={<Dashboard />} />
 * </Route>
 * ```
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  isAuthenticated,
  isReady = true,
  pending,
  redirectTo = '/login'
}) => {
  // 等待初始化完成
  if (!isReady) {
    return pending ?? <PageLoading tip="正在验证身份..." showProgress />
  }

  // 未认证则跳转登录页
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  // 已认证，渲染子组件
  return <>{children}</>
}

export default ProtectedRoute

