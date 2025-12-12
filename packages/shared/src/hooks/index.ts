// 原有的通用hooks
export * from './useAuth'
export * from './useDict'
export * from './useForm'
export * from './usePermission'
export * from './useRequest'
export * from './useSmartCrud'
export * from './useTable'
export * from './useWebSocket'
export * from './useErrorHandler'
export * from './useCrudQuery'
export * from './useProductOptions'
export * from './useDeviceGroupOptions'
export * from './useProtocolConfig'

// 新增的IoT相关hooks
export { useIotDeviceManager } from './useIotDeviceManager'
export { useIotRealtime } from './useIotRealtime'
export { useIotChartsData, useRealtimeCompareDataInjector } from './useIotChartsData'
export { useIotStatistics } from './useIotStatistics'
export { useIotRecords, useHistoryRecordsController } from './useIotRecords'
export { useAllSkyImagerHistoryRecords, useAllSkyImagerHistoryRecordsController } from './useAllSkyImagerHistoryRecords'
export { useAllSkyImagerDayData } from './useAllSkyImagerDayData'
export { useRouteHttp } from './useRouteHttp'
export { useWeatherData } from './useWeatherData'

// 菜单相关hooks
export { useMenus } from './useMenus'
export * from './useMenuPermissions'

// 别名导出，兼容旧代码
export { useWebSocket as useIotWebSocket } from './useWebSocket'
