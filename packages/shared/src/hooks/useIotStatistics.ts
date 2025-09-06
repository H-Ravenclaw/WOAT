import { useState, useCallback, useEffect } from 'react'
import { iotService, StatisticsData, RequestStatisticsParams, StatisticsResponse } from '../services/iot'

interface UseIotStatisticsOptions {
  startTimestamp?: string
  endTimestamp?: string
  uid?: string
  field?: string
  order?: string
  autoFetch?: boolean
  onError?: (error: Error) => void
}

interface UseIotStatisticsReturn {
  statistics: StatisticsData | null
  loading: boolean
  error: Error | null
  initializeStatistics: (params: RequestStatisticsParams) => Promise<StatisticsResponse>
  refetch: () => Promise<void>
}

export function useIotStatistics(options: UseIotStatisticsOptions = {}): UseIotStatisticsReturn {
  const { 
    startTimestamp, 
    endTimestamp, 
    uid, 
    field, 
    order, 
    autoFetch = true, 
    onError 
  } = options

  const [statistics, setStatisticsData] = useState<StatisticsData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const initializeStatistics = useCallback(async (params: RequestStatisticsParams): Promise<StatisticsResponse> => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await iotService.statistics(params)
      console.log("use-iot", response)
      setStatisticsData({ ...response })

      return response
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch statistics')
      setError(error)
      onError?.(error)
      throw error
    } finally {
      setLoading(false)
    }
  }, []) // 移除 onError 依赖

  const refetch = useCallback(async () => {
    if (startTimestamp && endTimestamp && uid && field && order) {
      await initializeStatistics({
        startTimestamp,
        endTimestamp,
        uid,
        field,
        order
      })
    }
  }, [startTimestamp, endTimestamp, uid, field, order, initializeStatistics])

  // 自动获取数据 - 移除 initializeStatistics 依赖
  useEffect(() => {
    if (autoFetch && startTimestamp && endTimestamp && uid && field && order) {
      initializeStatistics({
        startTimestamp,
        endTimestamp,
        uid,
        field,
        order
      })
    }
  }, [autoFetch, startTimestamp, endTimestamp, uid, field, order]) // 移除 initializeStatistics 依赖

  return {
    statistics,
    loading,
    error,
    initializeStatistics,
    refetch
  }
}