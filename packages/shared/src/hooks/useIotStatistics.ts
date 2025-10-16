import { useState, useCallback, useEffect } from 'react'
import { iotService, StatisticsData, RequestStatisticsParams } from '../services'

interface UseIotStatisticsOptions {
  beginTime?: string
  endTime?: string
  uid?: string
  field?: string
  order?: string
  autoFetch?: boolean
  onError?: (error: Error) => void
}

interface UseIotStatisticsReturn {
  statistics: StatisticsData[] | null
  loading: boolean
  error: Error | null
  initializeStatistics: (params: RequestStatisticsParams) => Promise<StatisticsData[]>
  refetch: () => Promise<void>
}

export function useIotStatistics(options: UseIotStatisticsOptions = {}): UseIotStatisticsReturn {
  const { 
    beginTime, 
    endTime, 
    uid, 
    field, 
    order, 
    autoFetch = true, 
    onError 
  } = options

  const [statistics, setStatisticsData] = useState<StatisticsData[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const initializeStatistics = useCallback(async (params: RequestStatisticsParams): Promise<StatisticsData[]> => {
    try {
      setLoading(true)
      setError(null)
      
      if (!params.beginTime || !params.endTime || !params.uid || !params.field) {
        throw new Error('Invalid request parameters')
      }

      const response = await iotService.getStatistics(params)
      // response.data 已经是数组格式，无需转换
      const statisticsData = Array.isArray(response.data) ? response.data : []
      setStatisticsData(statisticsData)
      return statisticsData
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch statistics')
      setError(error)
      onError?.(error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const refetch = useCallback(async () => {
    if (beginTime && endTime && uid && field) {
      await initializeStatistics({
        beginTime,
        endTime,
        uid,
        field,
        order: (order as 'asc' | 'desc') || 'asc'
      })
    }
  }, [beginTime, endTime, uid, field, order, initializeStatistics])

  useEffect(() => {
    if (autoFetch && beginTime && endTime && uid && field) {
      initializeStatistics({
        beginTime,
        endTime,
        uid,
        field,
        order: (order as 'asc' | 'desc') || 'asc'
      }).catch(error => {
        console.error("API 调用失败:", error)
      })
    }
  }, [autoFetch, beginTime, endTime, uid, field, order, initializeStatistics])

  return {
    statistics,
    loading,
    error,
    initializeStatistics,
    refetch
  }
}