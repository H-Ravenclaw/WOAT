/**
 * 组件统一导出
 */

// 业务组件
export { CrudPage } from './business/CrudPage'
export type { CrudPageProps } from './business/CrudPage'

// 布局组件
export { MainLayout } from './layouts/MainLayout'
export { AuthLayout } from './layouts/AuthLayout'

// UI组件
export { PageLoading } from './ui/PageLoading'
export type { PageLoadingProps } from './ui/PageLoading'
export { ErrorBoundary } from './ui/ErrorBoundary'
export { PermissionGate } from './ui/PermissionGate'
export type { PermissionGateProps } from './ui/PermissionGate'
export { Breadcrumb } from './ui/Breadcrumb'
export type { BreadcrumbProps } from './ui/Breadcrumb'
