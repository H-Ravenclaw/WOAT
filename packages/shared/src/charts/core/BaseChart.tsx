import React, { useRef, useEffect, useMemo } from 'react'
import * as echarts from 'echarts/core'
import { BaseChartProps, ChartType, SeriesData } from './types'
import { getTheme } from './themes'

export const BaseChart: React.FC<BaseChartProps> = ({
  type,
  data,
  config = {},
  width = '100%',
  height = '300px',
  theme = 'dark',
  className,
  style
}) => {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  const chartTheme = useMemo(() => getTheme(theme), [theme])

  // 生成ECharts配置
  const chartOption = useMemo(() => {
    const baseOption: echarts.EChartsCoreOption = {
      backgroundColor: chartTheme.backgroundColor,
      textStyle: {
        color: chartTheme.textColor
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: config.title ? '15%' : '3%',
        containLabel: true,
        ...config.grid
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: chartTheme.tooltipBg,
        borderColor: chartTheme.primaryColor,
        textStyle: {
          color: '#ffffff'
        },
        ...config.tooltip
      },
      legend: config.displayOptions?.showLegend !== false ? {
        textStyle: {
          color: chartTheme.textColor
        },
        ...config.legend
      } : undefined,
      title: config.title ? {
        text: config.title,
        textStyle: {
          color: chartTheme.textColor
        }
      } : undefined,
      animation: config.animation !== false
    }

    // 根据图表类型生成配置
    switch (type) {
      case ChartType.LINE:
        return generateLineConfig(baseOption, data, chartTheme, config)
      case ChartType.BAR:
        return generateBarConfig(baseOption, data, chartTheme, config)
      case ChartType.PIE:
        return generatePieConfig(baseOption, data, chartTheme, config)
      case ChartType.GAUGE:
        return generateGaugeConfig(baseOption, data, chartTheme, config)
      case ChartType.MIXED:
        return generateMixedConfig(baseOption, data, chartTheme, config)
      default:
        return baseOption
    }
  }, [type, data, chartTheme, config])

  // 初始化图表
  useEffect(() => {
    if (!chartRef.current) return

    chartInstance.current = echarts.init(chartRef.current)

    return () => {
      chartInstance.current?.dispose()
      chartInstance.current = null
    }
  }, [])

  // 更新图表配置
  useEffect(() => {
    if (chartInstance.current && chartOption) {
      chartInstance.current.setOption(chartOption, true)
    }
  }, [chartOption])

  // 响应式处理
  useEffect(() => {
    const handleResize = () => {
      chartInstance.current?.resize()
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div
      ref={chartRef}
      className={className}
      style={{
        width,
        height,
        ...style
      }}
    />
  )
}

// 折线图配置生成
function generateLineConfig(
  baseOption: echarts.EChartsCoreOption,
  data: SeriesData[],
  theme: any,
  config: any
): echarts.EChartsCoreOption {
  const xAxisData = data[0]?.data?.map(item => item.name) || []
  
  return {
    ...baseOption,
    xAxis: {
      type: 'category',
      data: xAxisData,
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.textColor },
      splitLine: { show: false }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.textColor },
      splitLine: { lineStyle: { color: theme.gridColor } }
    },
    series: data.map((series, index) => ({
      name: series.name,
      type: 'line',
      data: series.data.map(item => item.value),
      smooth: config.displayOptions?.smooth || false,
      symbol: config.displayOptions?.showSymbol !== false ? 'circle' : 'none',
      symbolSize: 4,
      lineStyle: { color: theme.colors[index % theme.colors.length] },
      itemStyle: { color: theme.colors[index % theme.colors.length] },
      areaStyle: config.displayOptions?.areaStyle ? {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: theme.colors[index % theme.colors.length] },
          { offset: 1, color: 'transparent' }
        ])
      } : undefined
    }))
  }
}

// 柱状图配置生成
function generateBarConfig(
  baseOption: echarts.EChartsCoreOption,
  data: SeriesData[],
  theme: any,
  config: any
): echarts.EChartsCoreOption {
  const xAxisData = data[0]?.data?.map(item => item.name) || []
  
  return {
    ...baseOption,
    xAxis: {
      type: 'category',
      data: xAxisData,
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.textColor }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: theme.axisColor } },
      axisLabel: { color: theme.textColor },
      splitLine: { lineStyle: { color: theme.gridColor } }
    },
    series: data.map((series, index) => ({
      name: series.name,
      type: 'bar',
      data: series.data.map(item => item.value),
      itemStyle: { color: theme.colors[index % theme.colors.length] }
    }))
  }
}

// 饼图配置生成
function generatePieConfig(
  baseOption: echarts.EChartsCoreOption,
  data: SeriesData[],
  theme: any,
  config: any
): echarts.EChartsCoreOption {
  const pieData = data[0]?.data || []
  
  return {
    ...baseOption,
    series: [{
      type: 'pie',
      radius: config.radius || ['40%', '70%'],
      roseType: config.displayOptions?.roseType ? 'radius' : undefined,
      data: pieData.map((item, index) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: theme.colors[index % theme.colors.length] }
      })),
      label: {
        color: theme.textColor
      },
      labelLine: {
        lineStyle: { color: theme.textColor }
      }
    }]
  }
}

// 仪表盘配置生成
function generateGaugeConfig(
  baseOption: echarts.EChartsCoreOption,
  data: SeriesData[],
  theme: any,
  config: any
): echarts.EChartsCoreOption {
  const value = data[0]?.data?.[0]?.value || 0
  
  return {
    ...baseOption,
    series: [{
      type: 'gauge',
      min: config.min || 0,
      max: config.max || 100,
      splitNumber: config.splitNumber || 10,
      radius: '80%',
      axisLine: {
        lineStyle: {
          width: 10,
          color: [[1, theme.gridColor]]
        }
      },
      axisTick: {
        distance: -15,
        length: 8,
        lineStyle: { color: theme.textColor }
      },
      axisLabel: {
        distance: -25,
        color: theme.textColor,
        fontSize: 12
      },
      pointer: {
        itemStyle: { color: theme.primaryColor }
      },
      detail: {
        valueAnimation: true,
        formatter: `{value}${config.unit || ''}`,
        color: theme.textColor,
        fontSize: 16
      },
      data: [{ value, name: data[0]?.name || '' }]
    }]
  }
}

// 混合图表配置生成
function generateMixedConfig(
  baseOption: echarts.EChartsCoreOption,
  data: SeriesData[],
  theme: any,
  config: any
): echarts.EChartsCoreOption {
  const upperData = data.find(s => s.name.includes('upper')) || data[0]
  const lowerData = data.find(s => s.name.includes('lower')) || data[1]
  
  const xAxisData = upperData?.data?.map(item => item.name) || []
  
  return {
    ...baseOption,
    grid: [
      { left: '3%', right: '4%', height: '40%', containLabel: true },
      { left: '3%', right: '4%', top: '65%', height: '30%', containLabel: true }
    ],
    xAxis: [
      {
        type: 'category',
        gridIndex: 0,
        data: xAxisData,
        axisLine: { lineStyle: { color: theme.axisColor } },
        axisLabel: { color: theme.textColor },
        position: 'top'
      },
      {
        type: 'category',
        gridIndex: 1,
        data: xAxisData,
        axisLine: { lineStyle: { color: theme.axisColor } },
        axisLabel: { color: theme.textColor }
      }
    ],
    yAxis: [
      {
        type: 'value',
        gridIndex: 0,
        position: 'left',
        axisLine: { lineStyle: { color: theme.axisColor } },
        axisLabel: { color: theme.textColor, interval: 0 },
        splitLine: { lineStyle: { color: theme.gridColor } }
      },
      {
        type: 'value',
        gridIndex: 1,
        position: 'left',
        axisLine: { lineStyle: { color: theme.axisColor } },
        axisLabel: { color: theme.textColor, interval: 0 },
        splitLine: { lineStyle: { color: theme.gridColor } }
      }
    ],
    series: [
      {
        name: upperData?.name || '上方数据',
        type: 'line',
        xAxisIndex: 0,
        yAxisIndex: 0,
        data: upperData?.data?.map(item => item.value) || [],
        smooth: true,
        symbol: 'none',
        lineStyle: { color: theme.primaryColor },
        itemStyle: { color: theme.primaryColor }
      },
      {
        name: lowerData?.name || '下方数据',
        type: 'line',
        xAxisIndex: 1,
        yAxisIndex: 1,
        data: lowerData?.data?.map(item => item.value) || [],
        smooth: true,
        symbol: 'none',
        lineStyle: { color: theme.secondaryColor },
        itemStyle: { color: theme.secondaryColor }
      }
    ]
  }
}
