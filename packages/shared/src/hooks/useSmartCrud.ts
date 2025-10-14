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

  // API路径配置
  const apiPaths = {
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
      
      // 发送请求
      const response = await apiClient.get<PaginatedData<T>>(apiPaths.list, { params })
      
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
        
        setData(result.records || [])
        setTotal(result.total || 0)
        setCurrent(result.current || current)
      } else {
        throw new Error(response.message || '加载数据失败')
      }
    } catch (err) {
      const error = err as Error
      setError(error)
      message.error(error.message)
      
      if (onError) {
        onError(error, 'list')
      }
    } finally {
      setLoading(false)
    }
  }, [current, size, searchParams, apiPaths.list])

  // ========================================
  // CRUD操作
  // ========================================

  const create = useCallback(async (createData: Omit<T, 'id'>) => {
    try {
      setLoading(true)
      
      const response = await apiClient.post<T>(apiPaths.create, createData)
      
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
  }, [apiPaths.create, loadData, onError])

  const update = useCallback(async (id: string | number, updateData: Partial<T>) => {
    try {
      setLoading(true)
      
      const response = await apiClient.post<T>(apiPaths.update, { ...updateData, id })
      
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
  }, [apiPaths.update, loadData, onError])

  const remove = useCallback(async (id: string | number) => {
    try {
      setLoading(true)
      
      const response = await apiClient.post<void>(apiPaths.delete, { id })
      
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
  }, [apiPaths.delete, loadData, selectedRowKeys, onError])

  const batchRemove = useCallback(async (ids: (string | number)[]) => {
    try {
      setLoading(true)
      
      const response = await apiClient.post<void>(apiPaths.batchDelete, { ids })
      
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
  }, [apiPaths.batchDelete, loadData, onError])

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

  // 初始加载
  useEffect(() => {
    if (autoLoad) {
      loadData()
    }
  }, [])

  // 参数变化时重新加载
  useEffect(() => {
    if (autoLoad) {
      loadData()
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
