/**
 * 智能CRUD Hook - 终极版本
 */

import { useState, useCallback, useEffect, useRef } from 'react'
import { message } from 'antd'
import { apiClient } from '../services/api/client'
import type { 
  CrudResult, 
  UseCrudOptions, 
  ApiResponse, 
  PaginatedData,
  BaseEntity 
} from '../types'

export function useSmartCrud<T extends BaseEntity>(
  options: UseCrudOptions<T>
): CrudResult<T> {
  const { 
    endpoint, 
    initialPage = 1, 
    initialPageSize = 10, 
    autoLoad = true,
    initialParams = {},
    defaultParams = {},
    buildParams,
    api = {},
    transformResponse,
    onError
  } = options

  // 状态管理
  const [data, setData] = useState<T[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(initialPage)
  const [size, setPageSize] = useState(initialPageSize)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [searchParams, setSearchParams] = useState<any>(initialParams)
  
  // 选择状态
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [selectedRows, setSelectedRows] = useState<T[]>([])
  
  // 稳定引用
  const buildParamsRef = useRef(buildParams)
  buildParamsRef.current = buildParams
  
  const defaultParamsRef = useRef(defaultParams)
  defaultParamsRef.current = defaultParams

  // API配置（支持字符串路径或函数）
  const apiConfig: {
    list: string | ((params?: any) => Promise<any>)
    create: string | ((data: any) => Promise<any>)
    update: string | ((data: any) => Promise<any>)
    delete: string | ((id: any) => Promise<any>)
    batchDelete: string
  } = {
    list: api.list || `${endpoint}/view`,
    create: api.create || `${endpoint}/add`,
    update: api.update || `${endpoint}/edit`,
    delete: api.delete || `${endpoint}/del`,
    batchDelete: `${endpoint}/batchDel`
  }

  // ========================================
  // 数据加载
  // ========================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // 构建请求参数
      let params = {
        current,
        size,
        ...defaultParamsRef.current,
        ...searchParams
      }
      
      // 自定义参数构建
      if (buildParamsRef.current) {
        params = buildParamsRef.current(params)
      }
      
      // 发送请求（支持函数式 API）
      let response: any
      const listApi = apiConfig.list
      if (typeof listApi === 'function') {
        // 如果是函数，直接调用（函数已经返回完整响应）
        response = await listApi(params)
      } else {
        // 如果是字符串路径，使用 apiClient
        response = await apiClient.get<PaginatedData<T>>(listApi, { params })
      }
      
      // 处理响应
      if (response.success) {
        let result = response.data
        
        // 自定义响应转换
        if (transformResponse?.list) {
          const transformed = transformResponse.list(response.data)
          result = {
            ...result,
            ...transformed
          }
        }
        
        // 兼容不同的响应格式
        let records: T[] = []
        let total = 0
        
        const anyResult = result as any
        
        if (Array.isArray(result)) {
          // 如果result直接是数组
          records = result
          total = result.length
        } else if (anyResult.records) {
          // 标准分页格式
          records = anyResult.records
          total = anyResult.total || 0
        } else if (anyResult.list) {
          // 有些后端用list字段
          records = anyResult.list
          total = anyResult.total || 0
        } else if (anyResult.data && Array.isArray(anyResult.data)) {
          // data字段是数组
          records = anyResult.data
          total = anyResult.total || anyResult.data.length
        } else if (anyResult.rows) {
          // 有些后端用rows字段
          records = anyResult.rows
          total = anyResult.total || 0
        }
        
        setData(records)
        setTotal(total)
        setCurrent(result.current || current)
      } else {
        throw new Error(response.message || '加载数据失败')
      }
    } catch (err) {
      const error = err as Error
      setError(error)
      // 错误已经在拦截器中统一处理并显示了，这里不再重复显示
      if (onError) {
        onError(error, 'list')
      }
    } finally {
      setLoading(false)
    }
  }, [current, size, searchParams, apiConfig.list])

  // ========================================
  // CRUD操作
  // ========================================

  const create = useCallback(async (createData: Omit<T, 'id'>) => {
    try {
      setLoading(true)
      
      let response: any
      // 判断 create 是函数还是字符串
      if (typeof apiConfig.create === 'function') {
        // 如果是函数，直接调用
        response = await apiConfig.create(createData)
      } else {
        // 如果是字符串，当作 URL 使用
        response = await apiClient.post<T>(apiConfig.create, createData)
      }
      
      if (response.success) {
        message.success('创建成功')
        await loadData()
      } else {
        throw new Error(response.message || '创建失败')
      }
    } catch (err) {
      const error = err as Error
      message.error(error.message)
      
      if (onError) {
        onError(error, 'create')
      }
      
      throw error
    } finally {
      setLoading(false)
    }
  }, [apiConfig.create, loadData, onError])

  const update = useCallback(async (id: string | number, updateData: Partial<T>) => {
    try {
      setLoading(true)
      
      let response: any
      const dataWithId = { ...updateData, id }
      
      // 判断 update 是函数还是字符串
      if (typeof apiConfig.update === 'function') {
        // 如果是函数，直接调用
        response = await apiConfig.update(dataWithId)
      } else {
        // 如果是字符串，当作 URL 使用
        response = await apiClient.post<T>(apiConfig.update, dataWithId)
      }
      
      if (response.success) {
        message.success('更新成功')
        await loadData()
      } else {
        throw new Error(response.message || '更新失败')
      }
    } catch (err) {
      const error = err as Error
      message.error(error.message)
      
      if (onError) {
        onError(error, 'update')
      }
      
      throw error
    } finally {
      setLoading(false)
    }
  }, [apiConfig.update, loadData, onError])

  const remove = useCallback(async (id: string | number) => {
    try {
      setLoading(true)
      
      const response = await apiClient.post<void>(apiConfig.delete as string, { id })
      
      if (response.success) {
        message.success('删除成功')
        
        // 清除选中状态
        if (selectedRowKeys.includes(id)) {
          setSelectedRowKeys(keys => keys.filter(key => key !== id))
          setSelectedRows(rows => rows.filter(row => row.id !== id))
        }
        
        await loadData()
      } else {
        throw new Error(response.message || '删除失败')
      }
    } catch (err) {
      const error = err as Error
      message.error(error.message)
      
      if (onError) {
        onError(error, 'delete')
      }
      
      throw error
    } finally {
      setLoading(false)
    }
  }, [apiConfig.delete, loadData, selectedRowKeys, onError])

  const batchRemove = useCallback(async (ids: (string | number)[]) => {
    try {
      setLoading(true)
      
      const response = await apiClient.post<void>(apiConfig.batchDelete as string, { ids })
      
      if (response.success) {
        message.success(`成功删除${ids.length}条记录`)
        
        // 清除选中状态
        clearSelection()
        
        await loadData()
      } else {
        throw new Error(response.message || '批量删除失败')
      }
    } catch (err) {
      const error = err as Error
      message.error(error.message)
      
      if (onError) {
        onError(error, 'delete')
      }
      
      throw error
    } finally {
      setLoading(false)
    }
  }, [apiConfig.batchDelete, loadData, onError])

  // ========================================
  // 查询操作
  // ========================================

  const search = useCallback((params: any) => {
    setSearchParams(params)
    setCurrent(1) // 重置到第一页
  }, [])

  const changePage = useCallback((page: number, newSize?: number) => {
    setCurrent(page)
    if (newSize && newSize !== size) {
      setPageSize(newSize)
    }
  }, [size])

  const refresh = useCallback(() => {
    loadData()
  }, [loadData])

  // ========================================
  // 选择操作
  // ========================================

  const selectRows = useCallback((keys: React.Key[], rows: T[]) => {
    setSelectedRowKeys(keys)
    setSelectedRows(rows)
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedRowKeys([])
    setSelectedRows([])
  }, [])

  // ========================================
  // 状态重置
  // ========================================

  const reset = useCallback(() => {
    setData([])
    setTotal(0)
    setCurrent(initialPage)
    setPageSize(initialPageSize)
    setSearchParams(initialParams)
    setSelectedRowKeys([])
    setSelectedRows([])
    setError(null)
  }, [initialPage, initialPageSize, initialParams])

  // ========================================
  // 生命周期
  // ========================================

  // 初始加载和参数变化时重新加载（合并为一个 useEffect 避免重复请求）
  const isInitialMount = useRef(true)
  
  useEffect(() => {
    if (autoLoad) {
      // 初次挂载时只加载一次
      if (isInitialMount.current) {
        loadData()
        isInitialMount.current = false
      } else {
        // 后续参数变化时才加载
        loadData()
      }
    }
  }, [current, size, searchParams])

  return {
    // 数据状态
    data,
    total,
    current,
    size,
    loading,
    error,
    
    // 选中状态
    selectedRowKeys,
    selectedRows,
    
    // CRUD操作
    create,
    update,
    remove,
    batchRemove,
    
    // 查询操作
    search,
    changePage,
    refresh,
    
    // 选择操作
    selectRows,
    clearSelection,
    
    // 状态重置
    reset
  }
}
