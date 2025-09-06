import { useState, useCallback } from 'react'
import { iotService, RecordEntry, RecordsResponse, RequestRecordsParams } from '../services/iot'

interface UseIotRecordsOptions {
  onError?: (error: Error) => void
}

interface UseIotRecordsReturn {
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

export function useIotRecords(options: UseIotRecordsOptions = {}): UseIotRecordsReturn {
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

  // 获取记录列表
  const fetchRecords = useCallback(async (params: RequestRecordsParams): Promise<RecordsResponse> => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await iotService.getCollectDataPageList(params)
      
      // 限制最大显示条数，避免卡顿
      const MAX_ROWS = 200
      const limitedRecords = response.records.slice(0, MAX_ROWS)
      
      setRecords(limitedRecords)
      setPagination({
        current: response.current,
        size: response.size,
        total: response.total,
        pages: response.pages,
      })
      
      return response
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch records')
      setError(error)
      onError?.(error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [onError])

  // 导出记录
  const exportRecords = useCallback(async (params: Omit<RequestRecordsParams, 'current' | 'size'>) => {
    try {
      setLoading(true)
      setError(null)
      
      const blob = await iotService.exportCollectData(params)
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'IoT_Records.xlsx'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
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
