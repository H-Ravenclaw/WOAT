import { SeriesData, ChartDataPoint } from '../core/types'
import { getDecimalPlaces, defaultIotFormatConfig } from './iotDataFormatter'

/**
 * 标准化数据格式
 */
export const normalizeData = (data: any[]): ChartDataPoint[] => {
  if (!Array.isArray(data)) return []
  
  return data.map(item => {
    if (typeof item === 'object' && item !== null) {
      return {
        name: item.name || item.label || String(item.x || ''),
        value: Number(item.value || item.y || 0),
        ...item
      }
    }
    return {
      name: String(item),
      value: Number(item) || 0
    }
  })
}

/**
 * 格式化数值 - 使用 IoT 配置系统
 */
export const formatValue = (value: number, field?: string, decimalPlaces?: number): number => {
  const places = decimalPlaces ?? (field ? getDecimalPlaces(field) : defaultIotFormatConfig.defaultDecimalPlaces)
  return parseFloat(value.toFixed(places))
}

/**
 * 聚合数据
 */
export const aggregateData = (data: ChartDataPoint[], maxItems: number = 10): ChartDataPoint[] => {
  if (data.length <= maxItems) return data

  const sorted = [...data].sort((a, b) => b.value - a.value)
  const topItems = sorted.slice(0, maxItems - 1)
  const otherItems = sorted.slice(maxItems - 1)
  
  const otherSum = otherItems.reduce((sum, item) => sum + item.value, 0)
  
  return [
    ...topItems,
    { name: '其他', value: otherSum }
  ]
}

/**
 * 构建多字段数据
 */
export const buildMultiFieldData = (fields: string[], currentValue: number, decimalPlaces: number = 2): SeriesData[] => {
  return fields.map(field => ({
    name: field,
    data: [{
      name: field,
      value: formatValue(currentValue, field, decimalPlaces)
    }]
  }))
}

/**
 * 处理时间序列数据
 */
export const processTimeSeriesData = (data: any[], timeField: string = 'time', valueField: string = 'value'): ChartDataPoint[] => {
  if (!Array.isArray(data)) return []
  
  return data.map(item => ({
    name: item[timeField] || '',
    value: Number(item[valueField]) || 0,
    ...item
  }))
}

/**
 * 生成颜色序列
 */
export const generateColors = (count: number, baseColors: string[]): string[] => {
  const colors: string[] = []
  for (let i = 0; i < count; i++) {
    colors.push(baseColors[i % baseColors.length])
  }
  return colors
}
