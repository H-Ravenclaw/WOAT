/**
 * 大屏通用组件库
 * 用于数据可视化大屏页面的通用组件
 */

// SurroundFrame - 数据框架组件
export { SurroundFrame, default as SurroundFrameDefault } from './SurroundFrame'
export type { SurroundFrameProps, ThemeColor } from './SurroundFrame/types'

// DataOverlay - 数据点覆盖层
export { DataOverlay, default as DataOverlayDefault } from './DataOverlay'
export type { DataOverlayProps, DataPoint, DataPointTheme } from './DataOverlay/types'

// ScreenLayout - 大屏页面容器
export { ScreenLayout, default as ScreenLayoutDefault } from './ScreenLayout'
export type { 
  ScreenLayoutProps, 
  RealtimeGroupConfig, 
  ChartConfigItem, 
  PageChartLayout,
  ExtraContentRenderer 
} from './ScreenLayout/types'

// 注意：DeviceAttr 类型从 @woat/shared/services 导出，避免重复导出
