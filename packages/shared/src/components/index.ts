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

export { RouteListener, getUserNavigationHistory, clearNavigationHistory } from './RouteListener'
export type { RouteListenerProps } from './RouteListener'

export { AdminPageWrapper, ModalTitle, createModalTitle } from './AdminPageWrapper'
export type { AdminPageWrapperProps, ModalTitleProps, ModalIconType } from './AdminPageWrapper'

// 大屏组件
export { SurroundFrame, DataOverlay, ScreenLayout } from './Screen'
export type { 
  SurroundFrameProps, 
  ThemeColor,
  DataOverlayProps, 
  DataPoint, 
  DataPointTheme,
  ScreenLayoutProps,
  RealtimeGroupConfig,
  ChartConfigItem,
  PageChartLayout,
  ExtraContentRenderer
} from './Screen'
// DeviceAttr 类型从 services 模块导出

// 已实现组件
export { PermissionGate, setGlobalPermissionChecker, resetGlobalPermissionChecker, usePermissionGate, withPermission } from './PermissionGate'
export type { PermissionChecker } from './PermissionGate'

export { DictSelect, getDictLabel, getDictColor } from './DictSelect'
export { DictTag, DictTagGroup } from './DictTag'

export { SmartCrudPage } from './SmartCrudPage'

export { ErrorBoundary, withErrorBoundary } from './ErrorBoundary'
export type { ErrorBoundaryProps } from './ErrorBoundary'

export { MapSelector } from './MapSelector'
export type { MapSelectorProps } from './MapSelector'

export { AssignUserModal } from './AssignUserModal'
export type { AssignUserModalProps } from './AssignUserModal'

export { default as HistoryRecordsModal } from './HistoryRecordsModal'
export type { HistoryController } from './HistoryRecordsModal'

// 待实现组件
export const SmartForm = () => null
export const SmartTable = () => null
export const SmartSearch = () => null
export const SmartModal = () => null
export const SmartDrawer = () => null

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
