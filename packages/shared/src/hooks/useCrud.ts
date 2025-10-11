/**
 * CRUD操作Hook
 * 设计模式：策略模式 - 封装不同的CRUD操作策略
 */

import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { message } from 'antd'
import type { BaseEntity, ApiResponse, PaginatedData } from '../types'
import { apiClient } from '../services/api/baseApi'

// ===================================
// Hook配置接口
// ===================================

export interface UseCrudOptions<T = any> {
  endpoint: string
  initialPage?: number
  initialPageSize?: number
  autoLoad?: boolean
  
  // 👈 新增：初始化参数（仅在首次加载时使用）
  initialParams?: Record<string, any>
  
  // 👈 新增：默认参数（每次请求都会携带）
  defaultParams?: Record<string, any>
  
  // 👈 新增：自定义参数构建函数
  buildParams?: (baseParams: Record<string, any>) => Record<string, any>
}

// ===================================
// Hook返回值接口
// ===================================

export interface CrudResult<T = any> {
  // 数据状态
  data: T[]
  total: number
  current: number
  size: number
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
  const { 
    endpoint, 
    initialPage = 1, 
    initialPageSize = 10, 
    autoLoad = true,
    initialParams = {}, // 👈 初始化时的默认搜索条件，会被搜索表单覆盖
    defaultParams = {}, // 👈 每次请求都携带的参数，不会被搜索覆盖
    buildParams // 👈 动态构建参数的函数
  } = options

  // 状态管理
  const [data, setData] = useState<T[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(initialPage)
  const [size, setPageSize] = useState(initialPageSize)
  const [loading, setLoading] = useState(false)
  const [searchParams, setSearchParams] = useState<any>(initialParams)
  
  // 👈 使用ref稳定函数和对象引用，避免无限循环
  const buildParamsRef = useRef(buildParams)
  buildParamsRef.current = buildParams
  
  const defaultParamsRef = useRef(defaultParams)
  defaultParamsRef.current = defaultParams

  // ===================================
  // 真实API服务调用 (匹配Demo项目的API模式)
  // ===================================

  const apiService = {
    async list(params: any): Promise<ApiResponse<PaginatedData<T>>> {
      // Demo模式: GET /{endpoint}/view
      return await apiClient.get(`${endpoint}/view`, { params })
    },

    async create(data: Omit<T, 'id'>): Promise<ApiResponse<T>> {
      // Demo模式: POST /{endpoint}/add
      return await apiClient.post(`${endpoint}/add`, data)
    },

    async update(id: string | number, data: Partial<T>): Promise<ApiResponse<T>> {
      // Demo模式: POST /{endpoint}/edit
      return await apiClient.post(`${endpoint}/edit`, { ...data, id })
    },

    async delete(id: string | number): Promise<ApiResponse<void>> {
      // Demo模式: POST /{endpoint}/del
      return await apiClient.post(`${endpoint}/del`, { id })
    }
  }

  // ===================================
  // CRUD操作实现
  // ===================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      
      // 构建基础参数
      let params = {
        current,
        size,
        ...defaultParamsRef.current,    // 👈 每次请求都携带的默认参数
        ...searchParams                 // 👈 搜索参数（可能包含initialParams）
      }
      
      // 如果提供了自定义参数构建函数，使用它来构建最终参数
      if (buildParamsRef.current) {
        params = buildParamsRef.current(params)
      }
      
      console.log(`🔍 useCrud.loadData 请求参数:`, params)
      const response = await apiService.list(params)
      console.log(`🔍 useCrud.loadData 响应数据:`, response)
      
      if (response.code === 200) {
        const records = response.data?.records || []
        const total = response.data?.total || 0
        const currentPage = response.data?.current || current
        
        console.log(`📊 useCrud.loadData 解析结果:`, { records, total, currentPage })
        
        setData(records)
        setTotal(total)
        setCurrent(currentPage)
      } else {
        message.error(response.message || '加载数据失败')
      }
    } catch (error) {
      message.error('加载数据失败')
      console.error('❌ useCrud.loadData 错误:', error)
    } finally {
      setLoading(false)
    }
  }, [current, size, searchParams])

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

  const changePage = useCallback((page: number, newSize?: number) => {
    setCurrent(page)
    if (newSize && newSize !== size) {  // 👈 修复：应该和状态中的size比较
      setPageSize(newSize)
    }
  }, [size])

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
  }, [current, size, searchParams])

  return {
    // 数据状态
    data,
    total,
    current,
    size,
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
