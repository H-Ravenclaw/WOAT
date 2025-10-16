/**
 * 组件系统入口
 * 注意：SmartCrudPage 等复杂组件实现将在下一阶段完成
 */

// 基础组件
export { PageLoading } from './PageLoading'
export type { PageLoadingProps } from './PageLoading'
export { PageLoadingDemo } from './PageLoading/Demo'

export { ProtectedRoute } from './ProtectedRoute'
export type { ProtectedRouteProps } from './ProtectedRoute'

export { ErrorBoundary } from './ErrorBoundary'

export { RouteListener, getUserNavigationHistory, clearNavigationHistory } from './RouteListener'
export type { RouteListenerProps } from './RouteListener'

export { AdminPageWrapper } from './AdminPageWrapper'
export type { AdminPageWrapperProps } from './AdminPageWrapper'

export { SmartCrudPage } from './SmartCrudPage'
export const SmartForm = () => null
export const SmartTable = () => null
export const SmartSearch = () => null
export const SmartModal = () => null
export const SmartDrawer = () => null
export const PermissionGate = () => null
export const DictSelect = () => null
export const DictTag = () => null

// 组件类型导出
export type { 
  SmartCrudPageProps,
  SmartFormProps,
  SmartTableProps,
  SmartSearchProps,
  SmartModalProps,
  SmartDrawerProps,
  PermissionGateProps,
  DictSelectProps,
  DictTagProps 
} from '../types/components'
