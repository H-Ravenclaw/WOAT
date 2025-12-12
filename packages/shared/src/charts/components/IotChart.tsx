import React, { useMemo } from 'react'
import { BaseChart, SeriesData, ChartType, getPreset } from '../index'
import Styles from "./style.module.scss" // TODO: 迁移样式到主样式系统

export interface IotChartConfig {
  field: string
  chartType?: 'line' | 'area' | 'bar' | 'pie' | 'rose' | 'graph' | 'mixed'
  preset?: string
  // 内容类型：'chart' 图表（默认）| 'video' 视频
  contentType?: 'chart' | 'video'
  // 视频源路径（当 contentType 为 'video' 时使用）
  videoSrc?: string
  // 混合图表的对比字段配置
  compareFields?: {
    upper: string  // 上方坐标系的字段
    lower: string  // 下方坐标系的字段
  }
  // 透传给底层图表工厂的显示配置（如条形图方向、排序、标签等）
  displayOptions?: any
  // 数值保留的小数位（默认 1 位）
  decimalPlaces?: number
  // 多字段模式
  fields?: string[]
}

export interface IotChartData {
  name: string
  unit?: string
  currentValue: number
  statistics: SeriesData[]
  // 对比数据（用于混合图表）
  compareData?: {
    [field: string]: {
      name: string
      unit?: string
      currentValue: number
      statistics: SeriesData[]
    }
  }
}

interface IotChartProps {
  config: IotChartConfig
  data: IotChartData
  style?: React.CSSProperties
}

export const IotChart: React.FC<IotChartProps> = ({
  config,
  data,
  style
}) => {
  const { chartType = 'line', preset, compareFields, displayOptions, fields } = config
  const decimalPlaces = config.decimalPlaces ?? 1
  
  // 数据加载检查
  if (!data) {
    return <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>加载中...</div>
  }
  
  const { name, unit, statistics, compareData } = data

  // 获取图表标题
  const chartTitle = useMemo(() => {
    if (chartType === 'mixed' && compareData && compareFields) {
      const upperName = compareData[compareFields.upper]?.name || compareFields.upper
      const lowerName = compareData[compareFields.lower]?.name || compareFields.lower
      return `${upperName} vs ${lowerName} 关系图`
    }
    return name
  }, [chartType, name, compareData, compareFields])

  const chartData = useMemo((): SeriesData[] => {
    // 混合图表：compareData.statistics 已被标准化为 SeriesData[]，取第一个系列的数据作为时间序列
    if (chartType === 'mixed' && compareFields && compareData) {
      const upperKey = compareFields.upper
      const lowerKey = compareFields.lower
      const upperName = compareData[upperKey]?.name || upperKey
      const lowerName = compareData[lowerKey]?.name || lowerKey
      const upperPoints = compareData[upperKey]?.statistics?.[0]?.data || []
      const lowerPoints = compareData[lowerKey]?.statistics?.[0]?.data || []

      const norm = (pts: any[]) => (pts || []).map((p: any) => ({
        // 兼容：优先使用标准化 name/value；兜底兼容原始 time/averValue
        name: p?.name ?? p?.time,
        value: Number(p?.value ?? p?.averValue ?? 0)
      }))

      if (upperPoints.length || lowerPoints.length) {
        return [
          { name: upperName, data: norm(upperPoints) },
          { name: lowerName, data: norm(lowerPoints) }
        ]
      }
    }

    // 横向条形图的多字段模式：将传入的 fields 作为分类项，值使用各字段的当前值
    if (chartType === 'bar' && Array.isArray(fields) && fields.length) {
      const points = fields.map((f) => {
        const meta = compareData?.[f]
        return {
          name: meta?.name || f,
          value: Number(meta?.currentValue ?? 0)
        }
      })
      return [{ name: name || '对比', data: points }]
    }

    // 玫瑰图的多字段模式：使用 compareData 的当前值作为扇区数据，并在名称中附带单位
    if ((chartType === 'rose' || chartType === 'pie') && Array.isArray(fields) && fields.length) {
      const points = fields.map((f) => {
        const meta = compareData?.[f]
        const unitSuffix = meta?.unit ? `(${meta.unit})` : ''
        return {
          name: `${meta?.name || f}${unitSuffix}`,
          value: Number(meta?.currentValue ?? 0)
        }
      })
      return [{ name: name || '对比', data: points }]
    }

    if (!statistics || statistics.length === 0) {
      return [{ name: '暂无数据', data: [] }]
    }

    // 玫瑰图数据处理 - 限制数据量并聚合（单字段历史统计）
    if (chartType === 'rose' || chartType === 'pie') {
      const baseData = statistics[0]?.data || []
      const aggregatedData = baseData.slice(-10).map((item, index) => ({
        name: `时段${index + 1}`,
        value: item.value
      }))
      return [{ name, data: aggregatedData }]
    }

    return statistics
  }, [statistics, chartType, name, compareData, compareFields, fields])

  // 图表类型映射
  const getChartType = (type: string): ChartType => {
    switch (type) {
      case 'bar': return ChartType.BAR
      case 'pie': 
      case 'rose': return ChartType.PIE
      case 'gauge': return ChartType.GAUGE
      case 'line':
      case 'area':
      case 'graph':
      case 'mixed':
      default: return ChartType.LINE
    }
  }

  // 根据图表类型和preset调整配置
  const chartConfig = useMemo(() => {
    // 如果有preset，使用preset配置
    if (preset) {
      const presetConfig = getPreset(preset as any)
      return { ...(presetConfig?.config || {}), ...(displayOptions || {}), decimalPlaces }
    }

    // 否则使用默认配置
    const baseConfig = {
      grid: { left: 30, right: 30, top: 45, bottom: 40 },
      tooltip: { trigger: 'axis' }
    } as any

    switch (chartType) {
      case 'area':
        return { ...baseConfig, areaStyle: true, smooth: true, yAxisName: unit, ...(displayOptions || {}), decimalPlaces }
      case 'rose':
        return {
          ...baseConfig,
          ...(displayOptions || {}), decimalPlaces }
      case 'graph':
        return { 
          ...baseConfig, 
          tooltip: { trigger: 'item' },
          layout: 'force',
          force: {
            repulsion: 100,
            gravity: 0.1,
            edgeLength: 30
          },
          ...(displayOptions || {}),
          decimalPlaces
        }
      case 'bar':
        return { ...baseConfig, tooltip: { trigger: 'axis' }, yAxisName: unit, ...(displayOptions || {}), decimalPlaces }
      case 'mixed': {
        // 取各自单位用于轴标签
        const upperUnit = compareFields?.upper ? (compareData?.[compareFields.upper]?.unit || '') : ''
        const lowerUnit = compareFields?.lower ? (compareData?.[compareFields.lower]?.unit || '') : ''
        return { 
          ...baseConfig,
          color: ['#4CAF50', '#FF6B6B'],
          grid: [
            { left: 10, right: 30, top: 30, bottom: '50%', containLabel: true }, // 上方坐标系
            { left: 10, right: 30, bottom: 20, top: '50%', containLabel: true }  // 下方坐标系
          ],
          // 仅设定坐标轴位置，不设置类目数据，保持由工厂统一生成
          xAxis: [
            { gridIndex: 0 },
            { gridIndex: 1, position: 'top' }
          ],
          yAxis: [
            { gridIndex: 0, name: upperUnit, axisLabel: { interval: 0 } },
            { gridIndex: 1, name: lowerUnit, axisLabel: { interval: 0 } }
          ],
          ...(displayOptions || {}),
          decimalPlaces
        }
      }
      default:
        return { ...baseConfig, yAxisName: unit, ...(displayOptions || {}), decimalPlaces }
    }
  }, [chartType, preset, chartData, compareData, compareFields, unit, displayOptions, decimalPlaces])

  // 获取主题
  const theme = preset ? getPreset(preset as any)?.theme || 'dark' : 'dark'
  const width = preset ? getPreset(preset as any)?.width || '100%' : '100%'
  const height = preset ? getPreset(preset as any)?.height || '160px' : '160px'

  // 允许在 chartConfig.ts 手动配置标题和容器样式
  const showTitle = (displayOptions as any)?.showTitle !== false
  const uiTitle = (displayOptions as any)?.title ?? chartTitle

  return (
    <div style={style}>
      {showTitle && <h4 className={ Styles.title}>{uiTitle}</h4>}
      <div className={ Styles.chart}>
        <BaseChart 
          type={getChartType(chartType)} 
          data={chartData} 
          config={chartType === 'mixed' ? {
            ...chartConfig,
            series: chartData.map((series, index) => ({
              name: series.name,
              type: 'line',
              data: series.data.map(item => [item.name, item.value]),
              xAxisIndex: index,
              yAxisIndex: index,
              smooth: true,
              symbol: 'circle',
              symbolSize: index === 0 ? 6 : 5,
              lineStyle: { width: index === 0 ? 2 : 2, type: index === 0 ? 'solid' : 'dashed' },
              areaStyle: { opacity: index === 0 ? 0.15 : 0.10 },
              emphasis: { focus: 'series' },
              endLabel: {
                show: true,
                formatter: (params: any) => `${Number(params.value[1]).toFixed(decimalPlaces)}`,
                color: index === 0 ? '#4CAF50' : '#FF6B6B',
                fontSize: 10
              },
              markPoint: {
                symbol: 'pin',
                symbolSize: 28,
                label: { color: '#fff' },
                data: [ { type: 'max' }, { type: 'min' } ]
              }
            }))
          } : chartConfig}
          width={width}
          height={height}
          theme={theme}
        />
      </div>
    </div>
  )
}

export default IotChart
