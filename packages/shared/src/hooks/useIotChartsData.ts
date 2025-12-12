import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { iotService, StatisticsData, DeviceAttr, DeviceData } from '../services'
import { SeriesData } from '../charts/types'
import dayjs from 'dayjs'

export interface ChartFieldConfig {
  field: string
  chartType?: 'line' | 'area' | 'bar' | 'pie' | 'rose' | 'graph' | 'mixed'
  preset?: string
  // 混合图表的对比字段配置
  compareFields?: {
    upper: string  // 上方坐标系的字段
    lower: string  // 下方坐标系的字段
  }
  timeRange?: {
    value: number
    unit: 'day' | 'hour' | 'minute'
  }
}

export interface ProcessedChartData {
  field: string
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

interface UseIotChartsDataOptions {
  deviceData?: DeviceData | null
  fields: ChartFieldConfig[]
  autoFetch?: boolean
  onError?: (error: Error) => void
}

interface UseIotChartsDataReturn {
  chartsData: Record<string, ProcessedChartData>
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useIotChartsData(options: UseIotChartsDataOptions): UseIotChartsDataReturn {
  const { deviceData, fields, autoFetch = true, onError } = options
  
  const [chartsData, setChartsData] = useState<Record<string, ProcessedChartData>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const fetchedRef = useRef(false)

  // 使用 useMemo 缓存字段数组，避免重复序列化
  const fieldsKey = useMemo(() => {
    return fields.map(f => f.field).sort().join(',')
  }, [fields])

  // 获取字段信息的辅助函数
  const getFieldInfo = useCallback((field: string) => {
    if (!deviceData?.attrs || !Array.isArray(deviceData.attrs)) {
      return { name: field, unit: '' }
    }
    
    const attr = deviceData.attrs.find(attr => attr.field === field)
    return {
      name: attr?.name || field,
      unit: attr?.unit || ''
    }
  }, [deviceData?.attrs])

  // 处理统计数据为图表数据格式
  const processStatisticsData = useCallback((statistics: StatisticsData[], fieldName: string): SeriesData[] => {
    if (!statistics || !Array.isArray(statistics) || statistics.length === 0) {
      return [{ name: '暂无数据', data: [] }]
    }

    const data = statistics.map(item => ({
      name: item.time,
      value: item.averValue
    })).sort((a, b) => a.name.localeCompare(b.name))

    return [{
      name: fieldName,
      data
    }]
  }, [])

  // 获取当前值
  const getCurrentValue = useCallback((statistics: StatisticsData[]): number => {
    if (!statistics || !Array.isArray(statistics) || statistics.length === 0) return 0
    const sortedData = [...statistics].sort((a, b) => b.time.localeCompare(a.time))
    return sortedData[0]?.averValue || 0
  }, [])

  // 批量获取统计数据
  const fetchChartsData = useCallback(async () => {
    if (!deviceData?.uid || fields.length === 0) {
      return
    }

    try {
      setLoading(true)
      setError(null)

      // 并行请求所有字段的数据
      const requests = fields.map(async (fieldConfig) => {
        const { field, timeRange = { value: 1, unit: 'day' }, compareFields } = fieldConfig
        
        // 当日 0 点 到 当日 24 点（当天结束）
        const timeParams = {
          beginTime: dayjs().startOf('day').format("YYYY-MM-DD HH:mm:ss"),
          endTime: dayjs().endOf('day').format("YYYY-MM-DD HH:mm:ss"),
        }

        try {
          const statisticsResponse = await iotService.getStatistics({
            ...timeParams,
            uid: deviceData.uid,
            field,
            order: "asc"
          })
          // statisticsResponse.data 是数组格式
          const statistics = Array.isArray(statisticsResponse.data) ? statisticsResponse.data : []

          const fieldInfo = getFieldInfo(field)
          const processedData: ProcessedChartData = {
            field,
            name: fieldInfo.name,
            unit: fieldInfo.unit,
            currentValue: getCurrentValue(statistics),
            statistics: processStatisticsData(statistics, fieldInfo.name)
          }

          // 处理混合图表的对比数据
          if (compareFields) {
            const compareRequests = [
              iotService.getStatistics({
                ...timeParams,
                uid: deviceData.uid,
                field: compareFields.upper,
                order: "asc"
              }),
              iotService.getStatistics({
                ...timeParams,
                uid: deviceData.uid,
                field: compareFields.lower,
                order: "asc"
              })
            ]

            const compareResults = await Promise.all(compareRequests)
            const compareData: ProcessedChartData['compareData'] = {}

            const upperData = Array.isArray(compareResults[0].data) ? compareResults[0].data : []
            const lowerData = Array.isArray(compareResults[1].data) ? compareResults[1].data : []
            
            compareData[compareFields.upper] = {
              name: getFieldInfo(compareFields.upper).name,
              unit: getFieldInfo(compareFields.upper).unit,
              currentValue: getCurrentValue(upperData),
              statistics: processStatisticsData(upperData, getFieldInfo(compareFields.upper).name)
            }

            compareData[compareFields.lower] = {
              name: getFieldInfo(compareFields.lower).name,
              unit: getFieldInfo(compareFields.lower).unit,
              currentValue: getCurrentValue(lowerData),
              statistics: processStatisticsData(lowerData, getFieldInfo(compareFields.lower).name)
            }

            processedData.compareData = compareData
          }

          return { field, data: processedData }
        } catch (error) {
          // 即使API失败，也返回空数据结构而不是抛出错误
          const fieldInfo = getFieldInfo(field)
          const emptyData: ProcessedChartData = {
            field,
            name: fieldInfo.name,
            unit: fieldInfo.unit,
            currentValue: 0,
            statistics: [{ name: '暂无数据', data: [] }]
          }
          
          return { field, data: emptyData }
        }
      })

      const results = await Promise.all(requests)
      
      // 将结果转换为 Record 格式
      const newChartsData: Record<string, ProcessedChartData> = {}
      results.forEach(({ field, data }) => {
        newChartsData[field] = data
      })

      setChartsData(newChartsData)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch charts data')
      setError(error)
      onError?.(error)
    } finally {
      setLoading(false)
    }
  }, [deviceData?.uid, fieldsKey, getFieldInfo, processStatisticsData, getCurrentValue, onError])

  // 重新获取数据
  const refetch = useCallback(async () => {
    fetchedRef.current = false
    await fetchChartsData()
  }, [fetchChartsData])

  // 自动获取数据
  useEffect(() => {
    if (autoFetch && deviceData?.uid && fields.length > 0 && !fetchedRef.current) {
      fetchChartsData()
      fetchedRef.current = true
    }
  }, [autoFetch, deviceData?.uid, fields.length, fetchChartsData])

  // 当关键参数变化时重置 fetchedRef
  useEffect(() => {
    fetchedRef.current = false
  }, [deviceData?.uid, fieldsKey])

  return {
    chartsData,
    loading,
    error,
    refetch
  }
}

// 复用型：从 realtimeMap 注入 compareData，适用于多字段条形/玫瑰/饼图；混合图保留历史 compareData
export function useRealtimeCompareDataInjector(params: {
  chartConfigs: ChartFieldConfig[]
  chartsData: Record<string, ProcessedChartData>
  deviceData?: DeviceData | null
  realtimeMap: Record<string, DeviceAttr>
}) {
  const { chartConfigs, chartsData, deviceData, realtimeMap } = params

  const getFieldInfo = (field: string) => {
    const attrs = deviceData?.attrs || []
    const meta = attrs.find(a => a.field === field)
    return { name: meta?.name || field, unit: meta?.unit || '' }
  }

  const buildCompareData = (fields?: string[]) => {
    if (!fields || !fields.length) return undefined
    const dict: NonNullable<ProcessedChartData['compareData']> = {}
    for (const f of fields) {
      const info = getFieldInfo(f)
      const rawValue = realtimeMap?.[f]?.value
      const numValue = rawValue !== undefined && rawValue !== null && rawValue !== '' 
        ? Number(rawValue) 
        : 0
      const currentValue = Number.isFinite(numValue) ? numValue : 0
      dict[f] = {
        name: info.name,
        unit: info.unit,
        currentValue,
        statistics: [],
      }
    }
    return dict
  }

  const all = [...(chartConfigs)]

  const effectiveDataMap: Record<string, ProcessedChartData> = {}
  for (const cfg of all) {
    const base = chartsData[cfg.field]
    
    // mixed 图表：从 chartsData 中提取 compareFields 的数据（不依赖 base）
    if (cfg.chartType === 'mixed' && (cfg as any).compareFields) {
      const compareFields = (cfg as any).compareFields
      const upperField = compareFields.upper
      const lowerField = compareFields.lower
      
      const compareData: NonNullable<ProcessedChartData['compareData']> = {}
      
      // 从 chartsData 中获取上方字段数据
      if (chartsData[upperField]) {
        const upperData = chartsData[upperField]
        compareData[upperField] = {
          name: upperData.name,
          unit: upperData.unit,
          currentValue: upperData.currentValue,
          statistics: upperData.statistics
        }
      }
      
      // 从 chartsData 中获取下方字段数据
      if (chartsData[lowerField]) {
        const lowerData = chartsData[lowerField]
        compareData[lowerField] = {
          name: lowerData.name,
          unit: lowerData.unit,
          currentValue: lowerData.currentValue,
          statistics: lowerData.statistics
        }
      }
      
      // mixed 图表使用虚拟字段，需要从 compareData 构建基础数据
      if (Object.keys(compareData).length > 0) {
        effectiveDataMap[cfg.field] = {
          field: cfg.field,
          name: (cfg as any).displayOptions?.title || `${compareData[upperField]?.name || upperField} vs ${compareData[lowerField]?.name || lowerField}`,
          unit: '',
          currentValue: 0,
          statistics: [{ name: '对比数据', data: [] }],
          compareData
        }
      }
      continue
    }

    // 多字段：bar/rose/pie 从实时值注入 compareData
    if ((cfg.chartType === 'bar' || cfg.chartType === 'rose' || cfg.chartType === 'pie') && Array.isArray((cfg as any).fields) && (cfg as any).fields.length) {
      if (base) {
        effectiveDataMap[cfg.field] = {
          ...base,
          compareData: buildCompareData((cfg as any).fields)
        }
      }
      continue
    }

    // 其他类型保留 base
    if (base) {
      effectiveDataMap[cfg.field] = base
    }
  }

  return { effectiveDataMap }
}
