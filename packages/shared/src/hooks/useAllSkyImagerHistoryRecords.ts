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
      const raw = response.data

      // ===============================
      // 1. 兼容不同的分页返回结构
      //    适配常见字段：records/data/list/rows 以及嵌套 data.xxx
      // ===============================
      let rawRecords: any[] = []
      let current = 1
      let size = params.size || 10
      let total = 0
      let pages = 0

      const pickArray = (obj: any): any[] => {
        if (!obj || typeof obj !== 'object') return []
        if (Array.isArray(obj.records)) return obj.records
        if (Array.isArray(obj.data)) return obj.data
        if (Array.isArray(obj.list)) return obj.list
        if (Array.isArray(obj.rows)) return obj.rows
        return []
      }

      if (Array.isArray(raw)) {
        // 纯数组场景：data 本身就是记录数组
        rawRecords = raw
        total = rawRecords.length
        size = rawRecords.length || size
        pages = 1
      } else if (raw && typeof raw === 'object') {
        // 先尝试在顶层解析
        rawRecords = pickArray(raw)

        // 如果顶层没有数组，再尝试从 raw.data 中解析
        if (!rawRecords.length && raw.data && typeof raw.data === 'object') {
          rawRecords = pickArray(raw.data)
        }

        // 兜底：如果仍然不是数组但本身就是对象集合，也允许直接展示
        if (!rawRecords.length && Array.isArray(raw.data)) {
          rawRecords = raw.data
        }

        const pageSource: any = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data))
          ? raw.data
          : raw

        current = pageSource.current || pageSource.pageNum || 1
        size = pageSource.size || pageSource.pageSize || params.size || 10
        total = pageSource.total ?? pageSource.totalCount ?? rawRecords.length
        pages = pageSource.pages
          || pageSource.pageCount
          || Math.ceil((total || 0) / (size || 10))
      }

      // 限制最大显示条数，避免卡顿
      const MAX_ROWS = 200
      const limitedRawRecords = rawRecords.slice(0, MAX_ROWS)

      // ===============================
      // 2. 适配 AllSkyImager 专用数据结构
      //    如果后端已经返回 record/records，则直接复用
      //    否则将平铺字段转换为通用的 RecordEntry 结构
      // ===============================
      const adaptedRecords: RecordEntry[] = (() => {
        if (!limitedRawRecords.length) return []

        const first = limitedRawRecords[0]
        const hasGenericStructure = Array.isArray(first?.record) || Array.isArray(first?.records)
        if (hasGenericStructure) {
          return limitedRawRecords as RecordEntry[]
        }

        // 平铺结构示例（推测）：
        // {
        //   totalCloudCover: '100.0%',
        //   thickCloudCover: '46%',
        //   illuminance: '0.0',
        //   thinCloudCover: '32.9%',
        //   createTime: '2025-09-15 12:00:00'
        // }

        const fieldDefs = [
          // 云量/云况/光照
          { field: 'thinCloudCover',  fieldName: '薄云量',     unit: '%' },
          { field: 'thickCloudCover', fieldName: '厚云量',     unit: '%' },
          { field: 'totalCloudCover', fieldName: '总云量',     unit: '%' },
          { field: 'cloudCoverage',   fieldName: '云覆盖',     unit: '%' },
          { field: 'cloudState',      fieldName: '云况',       unit: ''  },
          { field: 'illuminance',     fieldName: '光照度',     unit: 'cd/m²' },

          // 位置相关
          { field: 'longitude',       fieldName: '经度',       unit: '°' },
          { field: 'latitude',        fieldName: '纬度',       unit: '°' },
          { field: 'altitude',        fieldName: '海拔',       unit: 'm' },

          // 日出日落 & 太阳位置
          { field: 'sunriseTime',     fieldName: '日出时间',   unit: '' },
          { field: 'sunsetTime',      fieldName: '日落时间',   unit: '' },
          { field: 'azimuth',         fieldName: '方位角',     unit: '°' },
          { field: 'altitudeAngle',   fieldName: '高度角',     unit: '°' },

          // 环境量
          { field: 'brightness',      fieldName: '亮度',       unit: '%' },
          { field: 'temperature',     fieldName: '温度',       unit: '°C' },
          { field: 'humidity',        fieldName: '湿度',       unit: '%' },
          { field: 'rainfall',        fieldName: '降雨量',     unit: 'mm' },
        ]

        const normalizeValue = (value: any): number | '' => {
          if (value === null || value === undefined || value === '') return ''
          if (typeof value === 'number') return value
          if (typeof value === 'string') {
            const cleaned = value.includes('%') ? value.replace('%', '') : value
            const n = parseFloat(cleaned)
            return Number.isNaN(n) ? '' : n
          }
          return ''
        }

        return limitedRawRecords.map((item: any) => {
          const collectTime =
            item.collectTime ||
            item.createTime ||
            item.time ||
            (typeof item.timestamp === 'string' || typeof item.timestamp === 'number'
              ? String(item.timestamp)
              : '')

          const record = fieldDefs
            .map(({ field, fieldName, unit }) => {
              const rawVal = item[field]
              const numeric = normalizeValue(rawVal)

              // 如果既没有原始值也没有可解析的数值，则跳过
              if (rawVal === undefined && numeric === '') return null

              return {
                field,
                fieldName,
                unit,
                // 为了兼容 HistoryRecordsModal 曲线图，这里的 value 尽量给数值
                value: numeric === '' ? rawVal : numeric,
              }
            })
            .filter(Boolean)

          return {
            collectTime,
            record,
          } as RecordEntry
        })
      })()

      setRecords(adaptedRecords)
      setPagination({
        current,
        size,
        total,
        pages,
      })

      return {
        records: adaptedRecords,
        total,
        current,
        size,
        pages,
      }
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

      // 对于 AllSkyImager，后端通过 deviceName / myId 标识设备，这里直接将完整参数透传
      // 第二个参数仅用于拼接文件名，目前实现中未使用 deviceName 作为文件名
      await iotService.exportAllSkyImagerData(params as any, params.deviceName)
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
    if (!qStart || !qEnd) {
      return
    }

    // AllSkyImager 历史接口使用 myId 标识设备，这里固定为 cloud3
    const allSkyMyId = 'Hy0251213130535'

    return fetchRecords({
      // 仅保留与 AllSkyImager 历史查询相关的参数
      beginTime: qStart,
      endTime: qEnd,
      current,
      size,
      order: 'desc',
      sn: allSkyMyId,
    } as any)
  }, [fetchRecords, pageSize])

  const open = useCallback(() => {
    const { s, e } = initRange()
    setVisible(true)
    queryImpl(s, e, 1, pageSize)
  }, [initRange, queryImpl, pageSize])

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
    if (!start || !end) return

    const allSkyMyId = 'Hy0251213130535'

    exportRecords({ 
      // 仅保留与 AllSkyImager 数据导出相关的参数
      beginTime: start, 
      endTime: end, 
      order: 'desc',
      sn: allSkyMyId,
    } as any)
  }, [start, end, exportRecords])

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
