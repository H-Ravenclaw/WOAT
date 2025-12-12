import { useState, useCallback } from 'react'
import { iotService, RecordEntry, RecordsResponse, RequestRecordsParams } from '../services'

interface UseAllSkyImagerHistoryRecordsOptions {
  onError?: (error: Error) => void
}

interface UseAllSkyImagerHistoryRecordsReturn {
  records: RecordEntry[]
  loading: boolean
  error: Error | null
  pagination: {
    current: number
    size: number
    total: number
    pages: number
  }
  
  // 操作方法
  fetchRecords: (params: RequestRecordsParams) => Promise<RecordsResponse>
  exportRecords: (params: Omit<RequestRecordsParams, 'current' | 'size'>) => Promise<void>
  clearRecords: () => void
}

export function useAllSkyImagerHistoryRecords(options: UseAllSkyImagerHistoryRecordsOptions = {}): UseAllSkyImagerHistoryRecordsReturn {
  const { onError } = options
  
  const [records, setRecords] = useState<RecordEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [pagination, setPagination] = useState({
    current: 1,
    size: 10,
    total: 0,
    pages: 0,
  })

  // 获取记录列表 - 使用 AllSkyImager 专用接口
  const fetchRecords = useCallback(async (params: RequestRecordsParams): Promise<RecordsResponse> => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await iotService.getAllSkyImagerHistoryData(params)
      const recordsData = response.data
      
      // 限制最大显示条数，避免卡顿
      const MAX_ROWS = 200
      const limitedRecords = recordsData.records.slice(0, MAX_ROWS)
      
      setRecords(limitedRecords)
      setPagination({
        current: recordsData.current || 1,
        size: recordsData.size || params.size || 10,
        total: recordsData.total,
        pages: recordsData.pages || Math.ceil(recordsData.total / (recordsData.size || 10)),
      })
      
      return recordsData
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch records')
      setError(error)
      onError?.(error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [onError])

  // 导出记录 - 使用 AllSkyImager 专用接口
  const exportRecords = useCallback(async (params: Omit<RequestRecordsParams, 'current' | 'size'> & { deviceName?: string }) => {
    try {
      setLoading(true)
      setError(null)
      
      const { deviceName, ...apiParams } = params
      await iotService.exportAllSkyImagerData(apiParams, deviceName)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to export records')
      setError(error)
      onError?.(error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [onError])

  // 清空记录
  const clearRecords = useCallback(() => {
    setRecords([])
    setPagination({
      current: 1,
      size: 10,
      total: 0,
      pages: 0,
    })
    setError(null)
  }, [])

  return {
    records,
    loading,
    error,
    pagination,
    fetchRecords,
    exportRecords,
    clearRecords,
  }
}

// Headless 控制器：统一管理 AllSkyImager 历史数据弹窗的可见性、时间区间、分页与导出
export function useAllSkyImagerHistoryRecordsController(params: {
  uid?: string
  keyPoint?: string
  deviceName?: string
  defaultRangeHours?: number
  onError?: (e: Error) => void
}) {
  const { uid, keyPoint, deviceName, defaultRangeHours = 24, onError } = params
  const { records, loading, error, pagination, fetchRecords, exportRecords, clearRecords } = useAllSkyImagerHistoryRecords({ onError })

  const [visible, setVisible] = useState(false)
  const [start, setStart] = useState<string>('') // 'YYYY-MM-DD HH:mm:ss'
  const [end, setEnd] = useState<string>('')
  const [pageSize, setPageSize] = useState<number>(20)

  const initRange = useCallback(() => {
    const endDate = new Date()
    const startDate = new Date(endDate.getTime() - defaultRangeHours * 60 * 60 * 1000)
    const fmt = (d: Date) => {
      const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    }
    const s = fmt(startDate)
    const e = fmt(endDate)
    setStart(s)
    setEnd(e)
    return { s, e }
  }, [defaultRangeHours])

  const queryImpl = useCallback((qStart: string, qEnd: string, current = 1, size = pageSize) => {
    if (!uid || !keyPoint || !qStart || !qEnd) {
      return
    }
    return fetchRecords({
      uid,
      keyPoint,
      startTime: qStart,
      endTime: qEnd,
      startTimestamp: qStart,
      endTimestamp: qEnd,
      current,
      size,
      order: 'desc',
    })
  }, [uid, keyPoint, fetchRecords, pageSize])

  const open = useCallback(() => {
    if (!uid) {
      return
    }
    const { s, e } = initRange()
    setVisible(true)
    queryImpl(s, e, 1, pageSize)
  }, [uid, keyPoint, initRange, queryImpl, pageSize])

  const close = useCallback(() => {
    setVisible(false)
    clearRecords()
  }, [clearRecords])

  const setRange = useCallback((s: string, e: string) => {
    setStart(s)
    setEnd(e)
  }, [])

  const query = useCallback(() => {
    if (!start || !end) return
    queryImpl(start, end, 1, pageSize)
  }, [queryImpl, start, end, pageSize])

  const exp = useCallback(() => {
    if (!uid || !keyPoint || !start || !end) return
    exportRecords({ 
      uid, 
      keyPoint, 
      startTime: start, 
      endTime: end, 
      startTimestamp: start, 
      endTimestamp: end, 
      order: 'desc',
      deviceName 
    } as any)
  }, [uid, keyPoint, start, end, deviceName, exportRecords])

  const changePage = useCallback((next: number) => {
    if (!start || !end) return
    queryImpl(start, end, next, pageSize)
  }, [queryImpl, start, end, pageSize])

  const changePageSize = useCallback((nextSize: number) => {
    setPageSize(nextSize)
    if (!start || !end) return
    queryImpl(start, end, 1, nextSize)
  }, [queryImpl, start, end])

  return {
    state: {
      visible,
      start,
      end,
      pageSize,
      records,
      loading,
      error,
      pagination,
    },
    actions: {
      open,
      close,
      setRange,
      query,
      export: exp,
      changePage,
      changePageSize,
    },
  }
}
