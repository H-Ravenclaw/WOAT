import { useState, useEffect, useCallback, useRef } from 'react'
import { iotService, DeviceData } from '../services'
import { SeriesData } from '../charts/types'
import type { ProcessedChartData } from './useIotChartsData'

export interface AllSkyImagerDayDataPoint {
  time: string
  value: number | string
}

// 使用 ProcessedChartData 作为数据格式，确保与其他图表系统兼容
export type ProcessedAllSkyImagerDayData = ProcessedChartData

interface UseAllSkyImagerDayDataOptions {
  deviceData?: DeviceData | null
  fields: string[]
  autoFetch?: boolean
  onError?: (error: Error) => void
}

interface UseAllSkyImagerDayDataReturn {
  dayData: Record<string, ProcessedAllSkyImagerDayData>
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useAllSkyImagerDayData(options: UseAllSkyImagerDayDataOptions): UseAllSkyImagerDayDataReturn {
  const { deviceData, fields, autoFetch = true, onError } = options

  const [dayData, setDayData] = useState<Record<string, ProcessedAllSkyImagerDayData>>({})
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

  // 处理当天数据为图表数据格式
  const processDayData = useCallback((rawData: any[], fieldName: string, fieldKey: string): SeriesData[] => {
    if (!rawData || !Array.isArray(rawData) || rawData.length === 0) {
      return [{ name: '暂无数据', data: [] }]
    }

    const data = rawData
      .map(item => {
        const value = item[fieldKey]
        // 处理百分比格式（如 "100.0%"）
        let numValue: number
        if (typeof value === 'string' && value.includes('%')) {
          numValue = parseFloat(value.replace('%', ''))
        } else {
          numValue = typeof value === 'string' ? parseFloat(value) : (value || 0)
        }
        
        return {
          name: item.createTime,
          value: isNaN(numValue) ? 0 : numValue
        }
      })
      .filter(item => item.name) // 只过滤掉没有时间戳的数据
      .sort((a, b) => a.name.localeCompare(b.name))

    return [{
      name: fieldName,
      data
    }]
  }, [])

  // 获取当前值
  const getCurrentValue = useCallback((rawData: any[], fieldKey: string): number => {
    if (!rawData || !Array.isArray(rawData) || rawData.length === 0) return 0
    const sortedData = [...rawData].sort((a, b) => b.createTime.localeCompare(a.createTime))
    const lastValue = sortedData[0]?.[fieldKey]
    
    if (typeof lastValue === 'string' && lastValue.includes('%')) {
      return parseFloat(lastValue.replace('%', ''))
    }
    return typeof lastValue === 'string' ? parseFloat(lastValue) : (lastValue || 0)
  }, [])

  // 字段映射：field -> API字段名
  const fieldKeyMap: Record<string, string> = {
    'a1': 'thinCloudCover',      // 薄云量
    'a2': 'thickCloudCover',     // 厚云量
    'a3': 'illuminance',         // 光照度
    'a4': 'totalCloudCover'      // 总云量
  }

  // 批量获取当天数据
  const fetchDayData = useCallback(async () => {
    if (!deviceData?.uid || fields.length === 0) {
      return
    }

    try {
      setLoading(true)
      setError(null)

      // 获取当天数据，然后为每个字段提取对应的数据
      const response = await iotService.getAllSkyImagerDayList({
        sn: "Hy0251213130535"
      })

      const rawData = Array.isArray(response.data) ? response.data : []

      // 为每个字段处理数据
      const newDayData: Record<string, ProcessedAllSkyImagerDayData> = {}

      fields.forEach((field) => {
        try {
          const fieldKey = fieldKeyMap[field] || field
          const fieldInfo = getFieldInfo(field)

          const processedData: ProcessedAllSkyImagerDayData = {
            field,
            name: fieldInfo.name,
            unit: fieldInfo.unit || '',
            currentValue: getCurrentValue(rawData, fieldKey),
            statistics: processDayData(rawData, fieldInfo.name, fieldKey)
          }

          newDayData[field] = processedData
        } catch (error) {
          // 即使处理失败，也返回空数据结构而不是抛出错误
          const fieldInfo = getFieldInfo(field)
          const emptyData: ProcessedAllSkyImagerDayData = {
            field,
            name: fieldInfo.name,
            unit: fieldInfo.unit || '',
            currentValue: 0,
            statistics: [{ name: '暂无数据', data: [] }]
          }

          newDayData[field] = emptyData
        }
      })

      setDayData(newDayData)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch day data')
      setError(error)
      onError?.(error)
    } finally {
      setLoading(false)
    }
  }, [deviceData?.uid, fields, getFieldInfo, processDayData, getCurrentValue, onError])

  // 重新获取数据
  const refetch = useCallback(async () => {
    fetchedRef.current = false
    await fetchDayData()
  }, [fetchDayData])

  // 自动获取数据
  useEffect(() => {
    if (autoFetch && deviceData?.uid && fields.length > 0 && !fetchedRef.current) {
      fetchDayData()
      fetchedRef.current = true
    }
  }, [autoFetch, deviceData?.uid, fields, fetchDayData])

  // 当关键参数变化时重置 fetchedRef
  useEffect(() => {
    fetchedRef.current = false
  }, [deviceData?.uid, fields])

  return {
    dayData,
    loading,
    error,
    refetch
  }
}
