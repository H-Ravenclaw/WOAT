/**
 * CRUD操作Hook
 * 设计模式：策略模式 - 封装不同的CRUD操作策略
 */

import { useState, useCallback, useEffect } from 'react'
import { message } from 'antd'
import type { BaseEntity, ApiResponse, PaginatedData } from '../types'

// ===================================
// Hook配置接口
// ===================================

export interface UseCrudOptions<T = any> {
  endpoint: string
  initialPage?: number
  initialPageSize?: number
  autoLoad?: boolean
}

// ===================================
// Hook返回值接口
// ===================================

export interface CrudResult<T = any> {
  // 数据状态
  data: T[]
  total: number
  current: number
  pageSize: number
  loading: boolean
  
  // CRUD操作
  create: (data: Omit<T, 'id'>) => Promise<void>
  update: (id: string | number, data: Partial<T>) => Promise<void>
  remove: (id: string | number) => Promise<void>
  
  // 查询操作
  search: (params: any) => void
  changePage: (page: number, size?: number) => void
  refresh: () => void
}

// ===================================
// Hook实现
// ===================================

export function useCrud<T extends BaseEntity>(
  options: UseCrudOptions<T>
): CrudResult<T> {
  const { endpoint, initialPage = 1, initialPageSize = 10, autoLoad = true } = options

  // 状态管理
  const [data, setData] = useState<T[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [loading, setLoading] = useState(false)
  const [searchParams, setSearchParams] = useState<any>({})

  // ===================================
  // 模拟API服务 (策略模式的具体策略实现)
  // ===================================

  const apiService = {
    async list(params: any): Promise<ApiResponse<PaginatedData<T>>> {
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 600))
      
      // 模拟返回数据
      return {
        code: 0,
        message: 'success',
        success: true,
        data: {
          records: [] as T[], // 实际项目中这里是真实数据
          total: 0,
          current: params.current || 1,
          pageSize: params.pageSize || 10
        }
      }
    },

    async create(data: Omit<T, 'id'>): Promise<ApiResponse<T>> {
      await new Promise(resolve => setTimeout(resolve, 500))
      return {
        code: 0,
        message: '创建成功',
        success: true,
        data: { ...data, id: Date.now().toString() } as T
      }
    },

    async update(id: string | number, data: Partial<T>): Promise<ApiResponse<T>> {
      await new Promise(resolve => setTimeout(resolve, 500))
      return {
        code: 0,
        message: '更新成功',
        success: true,
        data: { ...data, id } as T
      }
    },

    async delete(id: string | number): Promise<ApiResponse<void>> {
      await new Promise(resolve => setTimeout(resolve, 500))
      return {
        code: 0,
        message: '删除成功',
        success: true,
        data: undefined
      }
    }
  }

  // ===================================
  // CRUD操作实现
  // ===================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      
      const params = {
        current,
        pageSize,
        ...searchParams
      }
      
      const response = await apiService.list(params)
      
      if (response.success) {
        setData(response.data.records)
        setTotal(response.data.total)
        setCurrent(response.data.current)
      } else {
        message.error(response.message || '加载数据失败')
      }
    } catch (error) {
      message.error('加载数据失败')
      console.error('Load data error:', error)
    } finally {
      setLoading(false)
    }
  }, [current, pageSize, searchParams])

  const create = useCallback(async (createData: Omit<T, 'id'>) => {
    try {
      setLoading(true)
      const response = await apiService.create(createData)
      
      if (response.success) {
        message.success('创建成功')
        await loadData() // 刷新列表
      } else {
        message.error(response.message || '创建失败')
      }
    } catch (error) {
      message.error('创建失败')
      throw error
    } finally {
      setLoading(false)
    }
  }, [loadData])

  const update = useCallback(async (id: string | number, updateData: Partial<T>) => {
    try {
      setLoading(true)
      const response = await apiService.update(id, updateData)
      
      if (response.success) {
        message.success('更新成功')
        await loadData() // 刷新列表
      } else {
        message.error(response.message || '更新失败')
      }
    } catch (error) {
      message.error('更新失败')
      throw error
    } finally {
      setLoading(false)
    }
  }, [loadData])

  const remove = useCallback(async (id: string | number) => {
    try {
      setLoading(true)
      const response = await apiService.delete(id)
      
      if (response.success) {
        message.success('删除成功')
        await loadData() // 刷新列表
      } else {
        message.error(response.message || '删除失败')
      }
    } catch (error) {
      message.error('删除失败')
      throw error
    } finally {
      setLoading(false)
    }
  }, [loadData])

  const search = useCallback((params: any) => {
    setSearchParams(params)
    setCurrent(1) // 重置到第一页
  }, [])

  const changePage = useCallback((page: number, size?: number) => {
    setCurrent(page)
    if (size && size !== pageSize) {
      setPageSize(size)
    }
  }, [pageSize])

  const refresh = useCallback(() => {
    loadData()
  }, [loadData])

  // 自动加载数据
  useEffect(() => {
    if (autoLoad) {
      loadData()
    }
  }, [loadData, autoLoad])

  // 当分页参数变化时重新加载
  useEffect(() => {
    if (autoLoad) {
      loadData()
    }
  }, [current, pageSize, searchParams])

  return {
    // 数据状态
    data,
    total,
    current,
    pageSize,
    loading,
    
    // CRUD操作
    create,
    update,
    remove,
    
    // 查询操作
    search,
    changePage,
    refresh
  }
}
