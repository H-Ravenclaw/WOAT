// Shared package public API
export * from './utils'
export * from './form'
export * from './table'
export * from './components'
export * from './core/logger'
export * from './contexts/LinkViewContext'
export * from './config'
export { default as httpClient, cancelGroup } from './core/http'
export { ProtectedRoute } from './router/ProtectedRoute'
export {
  bindAuthStorageSyncToLogin,
  preRenderAuthGuardToLogin,
  validateAndInitOnBoot,
  buildLoginUrl as buildLoginUrlWithRedirect, // backward-compat alias
  buildLoginUrl,
  logoutAndRedirect,
  bootstrapAuthApp,
} from './core/authBootstrap'
export { useRouteHttp } from './hooks/useRouteHttp'
export { RouteListener } from './router/RouteListener'
export { enableMswIfNeeded } from './dev/msw'
export * from './services/auth'
export * from './stores/createAuthStoreBase'

// IoT APIs
export * from './services/iot'
export { useIotRealtime } from './hooks/useIotRealtime'
export { useIotDeviceManager } from './hooks/useIotDeviceManager'
export { useIotRecords } from './hooks/useIotRecords'
export { useIotStatistics } from './hooks/useIotStatistics'

// Charts - 统一图表导出
export * from './charts'

// Utils
export * from './utils/urlParams'
