// 图表专用 Hook
export { useECharts } from './hooks/useECharts'

// 类型定义
export * from './types'

// 主题系统
export * from './themes'

// 配置工厂
export { chartConfigFactory } from './configFactory'

// 图表组件
export * from './components'

// 预设配置系统
export * from './presets'

// 工具函数
export * from './utils'

// IoT 图表配置类型
export type { IotChartConfig } from './components/IotChart'

// ECharts 核心模块注册
import * as echarts from 'echarts/core'
import { 
  LineChart, 
  BarChart, 
  PieChart, 
  GaugeChart,
  GraphChart
} from 'echarts/charts'
import { 
  TitleComponent, 
  TooltipComponent, 
  GridComponent, 
  LegendComponent 
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

// 注册必要的 ECharts 组件
echarts.use([
  LineChart,
  BarChart,
  PieChart,
  GaugeChart,
  GraphChart,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  CanvasRenderer
])

export { echarts }
