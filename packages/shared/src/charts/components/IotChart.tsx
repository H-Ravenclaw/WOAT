import React, { useMemo } from 'react'
import { BaseChart, SeriesData, ChartType, getPreset } from '../index'

export interface IotChartConfig {
  field: string
  chartType?: 'line' | 'area' | 'bar' | 'pie' | 'rose' | 'graph' | 'mixed'
  preset?: string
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
  className?: string
  style?: React.CSSProperties
}

export const IotChart: React.FC<IotChartProps> = ({
  config,
  data,
  className,
  style
}) => {
  const { chartType = 'line', preset, compareFields, displayOptions, fields } = config
  const { name, unit, currentValue, statistics, compareData } = data
  const decimalPlaces = config.decimalPlaces ?? 1

  // 获取图表标题
  const chartTitle = useMemo(() => {
    if (chartType === 'mixed' && compareData && compareFields) {
      const upperName = compareData[compareFields.upper]?.name || compareFields.upper
      const lowerName = compareData[compareFields.lower]?.name || compareFields.lower
      return `${upperName} vs ${lowerName}`
    }
    return name
  }, [chartType, name, compareData, compareFields])

  const chartData = useMemo((): SeriesData[] => {
    // 混合图表优先使用 compareData，不受主 statistics 为空的影响
    if (chartType === 'mixed') {
      const upperKey = compareFields?.upper
      const lowerKey = compareFields?.lower
      const upperSeries = (upperKey ? compareData?.[upperKey]?.statistics?.[0] : undefined)
      const lowerSeries = (lowerKey ? compareData?.[lowerKey]?.statistics?.[0] : undefined)

      const upperName = (upperKey && compareData?.[upperKey]?.name) || '上方数据'
      const lowerName = (lowerKey && compareData?.[lowerKey]?.name) || '下方数据'

      return [
        {
          name: upperName,
          data: upperSeries?.data || []
        },
        {
          name: lowerName,
          data: lowerSeries?.data || []
        }
      ]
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

    if (!statistics || statistics.length === 0) {
      return [{ name: '暂无数据', data: [] }]
    }

    // 玫瑰图数据处理 - 限制数据量并聚合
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
        return { ...baseConfig, roseType: 'radius', ...(displayOptions || {}), decimalPlaces }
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
            { left: 30, right: 30, top: 40, bottom: '58%' }, // 上方坐标系
            { left: 30, right: 30, top: '58%', bottom: 40 }  // 下方坐标系
          ],
          xAxis: [
            { type: 'category', gridIndex: 0, boundaryGap: false, axisLabel: { showMinLabel: true, showMaxLabel: true } },
            { type: 'category', gridIndex: 1, boundaryGap: false, position: 'top', axisLabel: { showMinLabel: true, showMaxLabel: true } }
          ],
          yAxis: [
            { type: 'value', gridIndex: 0, scale: true, splitNumber: 4, name: upperUnit, nameLocation: 'end', nameGap: 10, nameTextStyle: { color: '#999' } },
            { type: 'value', gridIndex: 1, scale: true, splitNumber: 4, name: lowerUnit, nameLocation: 'end', nameGap: 10, nameTextStyle: { color: '#999' } }
          ],
          legend: { top: 8 },
          tooltip: { trigger: 'axis' },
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
  const height = preset ? getPreset(preset as any)?.height || '250px' : '250px'

  return (
    <div className={className} style={style}>
      <h4>{chartTitle} {unit && `(${unit})`}</h4>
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
              fontSize: 11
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
      <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
        当前值: {currentValue.toFixed(decimalPlaces)} {unit || ''}
      </div>
      {compareData && compareFields && (
        <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
          对比值: 
          {compareData[compareFields.upper]?.currentValue.toFixed(decimalPlaces)} 
          {compareData[compareFields.upper]?.unit || ''}
          /
          {compareData[compareFields.lower]?.currentValue.toFixed(decimalPlaces)} 
          {compareData[compareFields.lower]?.unit || ''}
        </div>
      )}
    </div>
  )
}

export default IotChart
