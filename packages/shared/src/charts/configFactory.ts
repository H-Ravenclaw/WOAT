import * as echarts from 'echarts/core'
import { 
  ChartConfigFactory, 
  LineChartConfig, 
  BarChartConfig, 
  PieChartConfig, 
  GaugeChartConfig,
  SeriesData,
  ChartTheme 
} from './types'
import { getTheme, ThemeName } from './themes'

export class EChartsConfigFactory implements ChartConfigFactory {
  private getBaseConfig(config: any, theme: ChartTheme): Partial<echarts.EChartsCoreOption> {
    return {
      backgroundColor: theme.backgroundColor,
      animation: config.animation !== false,
      grid: {
        left: 30,
        right: 30,
        top: 45,
        bottom: 40,
        ...config.grid
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: theme.tooltipBg,
        textStyle: { color: theme.textColor },
        ...config.tooltip
      },
      legend: {
        top: 10,
        textStyle: { color: theme.textColor },
        ...config.legend
      }
    }
  }

  createLineChart(config: LineChartConfig, data: SeriesData[]): echarts.EChartsCoreOption {
    // 获取主题 - 支持 ThemeName 或 ChartTheme 对象
    const theme = typeof config.theme === 'string' ? getTheme(config.theme as ThemeName) : (config.theme || getTheme())
    const baseConfig = this.getBaseConfig(config, theme)

    // 动态生成图例数据
    const legendData = data.map(series => series.name).filter(name => name && name.trim() !== '')

    return {
      ...baseConfig,
      legend: {
        ...(baseConfig.legend || {}),
        data: legendData.length > 0 ? legendData : undefined
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data[0]?.data.map(item => item.name) || [],
        axisLabel: { color: theme.textColor },
        axisLine: { lineStyle: { color: theme.axisColor } }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: theme.textColor },
        splitLine: { lineStyle: { color: theme.gridColor } }
      },
      series: data.map((series, index) => ({
        ...series,
        type: 'line',
        smooth: config.smooth !== false,
        showSymbol: config.showSymbol !== false,
        data: series.data.map(item => Number(item.value)),
        lineStyle: { 
          color: index === 0 ? theme.primaryColor : theme.secondaryColor 
        },
        areaStyle: config.areaStyle ? {} : undefined,
        stack: config.stack,
        name: series.name
      }))
    }
  }

  createBarChart(config: BarChartConfig, data: SeriesData[]): echarts.EChartsCoreOption {
    const theme = typeof config.theme === 'string' ? getTheme(config.theme as ThemeName) : (config.theme || getTheme())
    const baseConfig = this.getBaseConfig(config, theme)

    return {
      ...baseConfig,
      xAxis: {
        type: 'category',
        data: data[0]?.data.map(item => item.name) || [],
        axisLabel: { color: theme.textColor },
        axisLine: { lineStyle: { color: theme.axisColor } }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: theme.textColor },
        splitLine: { lineStyle: { color: theme.gridColor } }
      },
      series: data.map((series, index) => ({
        ...series,
        name: series.name,
        type: 'bar',
        data: series.data.map(item => Number(item.value)),
        itemStyle: { 
          color: index === 0 ? theme.primaryColor : theme.secondaryColor 
        },
        barWidth: config.barWidth,
        barGap: config.barGap,
        stack: config.stack
      }))
    }
  }

  createPieChart(config: PieChartConfig, data: SeriesData[]): echarts.EChartsCoreOption {
    const theme = typeof config.theme === 'string' ? getTheme(config.theme as ThemeName) : (config.theme || getTheme())
    const baseConfig = this.getBaseConfig(config, theme)

    return {
      ...baseConfig,
      series: [{
        name: data[0]?.name || 'Pie Chart',
        type: 'pie',
        radius: config.radius || '50%',
        roseType: config.roseType,
        data: data[0]?.data.map(item => ({
          name: item.name,
          value: Number(item.value)
        })) || [],
        itemStyle: {
          borderRadius: 4,
          borderColor: theme.backgroundColor,
          borderWidth: 2
        },
        label: {
          color: theme.textColor
        }
      }]
    }
  }

  createGaugeChart(config: GaugeChartConfig, value: number): echarts.EChartsCoreOption {
    const theme = typeof config.theme === 'string' ? getTheme(config.theme as ThemeName) : (config.theme || getTheme())

    return {
      backgroundColor: theme.backgroundColor,
      series: [{
        type: 'gauge',
        startAngle: config.startAngle || 180,
        endAngle: config.endAngle || 0,
        min: config.min || 0,
        max: config.max || 100,
        splitNumber: config.splitNumber || 5,
        itemStyle: {
          color: theme.primaryColor,
          shadowColor: `${theme.primaryColor}45`,
          shadowBlur: 10,
          shadowOffsetX: 2,
          shadowOffsetY: 2
        },
        progress: {
          show: true,
          roundCap: true,
          width: 12
        },
        pointer: {
          icon: 'path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2097.05155,732.369577 2094.2393,735.416212 2090.62566,735.56078 C2090.53845,735.564269 2090.45117,735.566014 2090.36389,735.566014 L2090.36389,735.566014 C2086.74736,735.566014 2083.81557,732.63423 2083.81557,729.017692 C2083.81557,728.930412 2083.81732,728.84314 2083.82081,728.755929 L2088.2792,617.312956 C2088.32396,616.194028 2089.24407,615.30999 2090.36389,615.30999 Z',
          length: '55%',
          width: 10,
          offsetCenter: [0, '5%']
        },
        axisLine: {
          roundCap: true,
          lineStyle: { width: 12 }
        },
        axisTick: {
          splitNumber: 2,
          lineStyle: { width: 1, color: theme.secondaryColor }
        },
        splitLine: {
          length: 10,
          lineStyle: { width: 1, color: theme.secondaryColor }
        },
        axisLabel: {
          distance: 16,
          color: theme.secondaryColor,
          fontSize: 12,
          fontWeight: 'bolder'
        },
        title: { show: false },
        detail: {
          backgroundColor: '#fff',
          borderColor: '#999',
          borderWidth: 2,
          width: '140%',
          lineHeight: 34,
          height: 34,
          borderRadius: 8,
          offsetCenter: ['-200%', '-70%'],
          valueAnimation: true,
          formatter: (val: number) => `{value|${val.toFixed(1)}}{unit|${config.unit || ''}}`,
          rich: {
            value: { fontSize: 36, fontWeight: 'bolder', color: '#777' },
            unit: { fontSize: 16, color: '#999', padding: [0, 0, -20, 10] }
          }
        },
        data: [{ value: Number(value) }]
      }]
    }
  }
}

// 导出单例实例
export const chartConfigFactory = new EChartsConfigFactory()
