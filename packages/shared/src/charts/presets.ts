// 图表预设配置
import { LineChartProps } from './components/LineChart'
import { GaugeChartProps } from './components/GaugeChart'

// 折线图预设配置
export const CHART_PRESETS = {
  // 光伏发电趋势图
  photovoltaicTrend: {
    theme: "dark" as const,
    width: "100%",
    height: "200px",
    smooth: true,
    showSymbol: true,
    config: {
      legend: {
        data: ['发电功率', '转换效率'],
        bottom: 0
      },
      grid: {
        left: 40,
        right: 40,
        top: 20,
        bottom: 40
      }
    }
  } as Partial<LineChartProps>,

  // 功率仪表盘
  powerGauge: {
    theme: "photovoltaic" as const,
    width: "100%",
    height: "180px",
    min: 0,
    max: 100,
    unit: "kW"
  } as Partial<GaugeChartProps>,

  // 效率仪表盘  
  efficiencyGauge: {
    theme: "photovoltaic" as const,
    width: "100%", 
    height: "180px",
    min: 0,
    max: 100,
    unit: "%"
  } as Partial<GaugeChartProps>
}

// 获取预设配置
export function getPreset<T extends keyof typeof CHART_PRESETS>(name: T): typeof CHART_PRESETS[T] {
  return CHART_PRESETS[name]
}
