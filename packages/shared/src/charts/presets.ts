// 图表预设配置
import { LineChartProps } from './components/categories/LineChart'
import { GaugeChartProps } from './components/categories/GaugeChart'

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
        bottom: 0
      },
      grid: {
        left: 30,
        right: 30,
        top: 45,
        bottom: 40
      }
    }
  } as Partial<LineChartProps>,

  // 温湿度预设
  temperatureHumidity: {
    theme: "dark" as const,
    width: "100%",
    height: "200px",
    smooth: true,
    showSymbol: false,
    config: {
      grid: {
        left: 40,
        right: 40,
        top: 30,
        bottom: 30
      },
      tooltip: {
        trigger: 'axis'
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
