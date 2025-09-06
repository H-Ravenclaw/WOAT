import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { iotService, StatisticsData, DeviceAttr, DeviceData } from '../services/iot'
import { SeriesData } from '../charts/types'
import dayjs from 'dayjs'

interface ChartFieldConfig {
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

interface ProcessedChartData {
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
        
        const timeParams = {
          beginTime: dayjs().subtract(timeRange.value, timeRange.unit).format("YYYY-MM-DD HH:mm:ss"),
          endTime: dayjs().format("YYYY-MM-DD HH:mm:ss")
        }

        try {
          const statistics = await iotService.statistics({
            ...timeParams,
            uid: deviceData.uid,
            field,
            order: "asc"
          })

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
              iotService.statistics({
                ...timeParams,
                uid: deviceData.uid,
                field: compareFields.upper,
                order: "asc"
              }),
              iotService.statistics({
                ...timeParams,
                uid: deviceData.uid,
                field: compareFields.lower,
                order: "asc"
              })
            ]

            const compareResults = await Promise.all(compareRequests)
            const compareData: ProcessedChartData['compareData'] = {}

            compareData[compareFields.upper] = {
              name: getFieldInfo(compareFields.upper).name,
              unit: getFieldInfo(compareFields.upper).unit,
              currentValue: getCurrentValue(compareResults[0]),
              statistics: processStatisticsData(compareResults[0], getFieldInfo(compareFields.upper).name)
            }

            compareData[compareFields.lower] = {
              name: getFieldInfo(compareFields.lower).name,
              unit: getFieldInfo(compareFields.lower).unit,
              currentValue: getCurrentValue(compareResults[1]),
              statistics: processStatisticsData(compareResults[1], getFieldInfo(compareFields.lower).name)
            }

            processedData.compareData = compareData
          }

          return { field, data: processedData }
        } catch (error) {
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
  }, [deviceData?.uid, fields, getFieldInfo, processStatisticsData, getCurrentValue, onError])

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
  }, [deviceData?.uid, JSON.stringify(fields.map(f => f.field))])

  return {
    chartsData,
    loading,
    error,
    refetch
  }
}
