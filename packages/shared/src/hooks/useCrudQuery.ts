/**
 * useCrudQuery - 基于 TanStack Query 的 CRUD Hooks
 * 提供统一的 CRUD 查询和 mutation 接口
 */

import { useQuery, useMutation, useQueryClient, type UseQueryOptions } from '@tanstack/react-query'
import { message } from 'antd'
import { apiClient } from '../services/api/client'
import { queryKeys } from '../services/query/config'
import type { ApiResponse } from '../types'

// ========================================
// 类型定义
// ========================================

export interface UseListQueryOptions<T = any> {
  /**
   * API endpoint
   */
  endpoint: string
  
  /**
   * 查询参数
   */
  params?: Record<string, any>
  
  /**
   * 是否启用查询
   */
  enabled?: boolean
  
  /**
   * 成功回调
   */
  onSuccess?: (data: T[]) => void
  
  /**
   * 错误回调
   */
  onError?: (error: Error) => void
  
  /**
   * 查询配置
   */
  queryOptions?: Omit<UseQueryOptions<ApiResponse<T[]>>, 'queryKey' | 'queryFn'>
}

export interface UseDetailQueryOptions<T = any> {
  /**
   * API endpoint
   */
  endpoint: string
  
  /**
   * 记录ID
   */
  id: string | number
  
  /**
   * 是否启用查询
   */
  enabled?: boolean
  
  /**
   * 成功回调
   */
  onSuccess?: (data: T) => void
  
  /**
   * 错误回调
   */
  onError?: (error: Error) => void
}

export interface UseMutationOptions<T = any> {
  /**
   * API endpoint
   */
  endpoint: string
  
  /**
   * 成功回调
   */
  onSuccess?: (data: T) => void
  
  /**
   * 错误回调
   */
  onError?: (error: Error) => void
  
  /**
   * 成功消息
   */
  successMessage?: string
  
  /**
   * 是否自动刷新列表
   */
  autoInvalidate?: boolean
}

// ========================================
// Hooks
// ========================================

/**
 * 列表查询 Hook
 */
export function useListQuery<T = any>(options: UseListQueryOptions<T>) {
  const { endpoint, params = {}, enabled = true, onSuccess, onError, queryOptions } = options

  return useQuery({
    queryKey: queryKeys.generic.list(endpoint, params),
    queryFn: async () => {
      const response = await apiClient.get<T[]>(endpoint, { params })
      return response
    },
    enabled,
    ...queryOptions,
    onSuccess: (data: any) => {
      onSuccess?.(data?.data)
    },
    onError: (error: Error) => {
      onError?.(error)
    },
  } as any)
}

/**
 * 详情查询 Hook
 */
export function useDetailQuery<T = any>(options: UseDetailQueryOptions<T>) {
  const { endpoint, id, enabled = true, onSuccess, onError } = options

  return useQuery({
    queryKey: queryKeys.generic.detail(endpoint, id),
    queryFn: async () => {
      const response = await apiClient.get<T>(`${endpoint}/${id}`)
      return response
    },
    enabled: enabled && !!id,
    onSuccess: (data: any) => {
      onSuccess?.(data?.data)
    },
    onError: (error: Error) => {
      onError?.(error)
    },
  } as any)
}

/**
 * 创建 mutation Hook
 */
export function useCreateMutation<T = any>(options: UseMutationOptions<T>) {
  const { endpoint, onSuccess, onError, successMessage = '创建成功', autoInvalidate = true } = options
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<T>) => {
      const response = await apiClient.post<T>(endpoint, data)
      return response
    },
    onSuccess: (response) => {
      message.success(successMessage)
      if (autoInvalidate) {
        queryClient.invalidateQueries({ queryKey: ['generic', endpoint, 'list'] })
      }
      onSuccess?.(response.data)
    },
    onError: (error: Error) => {
      onError?.(error)
    },
  })
}

/**
 * 更新 mutation Hook
 */
export function useUpdateMutation<T = any>(options: UseMutationOptions<T>) {
  const { endpoint, onSuccess, onError, successMessage = '更新成功', autoInvalidate = true } = options
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string | number; data: Partial<T> }) => {
      const response = await apiClient.put<T>(`${endpoint}/${id}`, data)
      return response
    },
    onSuccess: (response, variables) => {
      message.success(successMessage)
      if (autoInvalidate) {
        queryClient.invalidateQueries({ queryKey: ['generic', endpoint, 'list'] })
        queryClient.invalidateQueries({ queryKey: queryKeys.generic.detail(endpoint, variables.id) })
      }
      onSuccess?.(response.data)
    },
    onError: (error: Error) => {
      onError?.(error)
    },
  })
}

/**
 * 删除 mutation Hook
 */
export function useDeleteMutation(options: UseMutationOptions<void>) {
  const { endpoint, onSuccess, onError, successMessage = '删除成功', autoInvalidate = true } = options
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string | number) => {
      await apiClient.delete(`${endpoint}/${id}`)
    },
    onSuccess: (_, id) => {
      message.success(successMessage)
      if (autoInvalidate) {
        queryClient.invalidateQueries({ queryKey: ['generic', endpoint, 'list'] })
        queryClient.invalidateQueries({ queryKey: queryKeys.generic.detail(endpoint, id) })
      }
      onSuccess?.()
    },
    onError: (error: Error) => {
      onError?.(error)
    },
  })
}

/**
 * CRUD 组合 Hook
 * 一次性返回所有 CRUD 操作
 */
export function useCrud<T = any>(endpoint: string) {
  return {
    // 查询
    useList: (params?: Record<string, any>, options?: Partial<UseListQueryOptions<T>>) =>
      useListQuery<T>({ endpoint, params, ...options }),
    
    useDetail: (id: string | number, options?: Partial<UseDetailQueryOptions<T>>) =>
      useDetailQuery<T>({ endpoint, id, ...options }),
    
    // Mutations
    useCreate: (options?: Partial<UseMutationOptions<T>>) =>
      useCreateMutation<T>({ endpoint, ...options }),
    
    useUpdate: (options?: Partial<UseMutationOptions<T>>) =>
      useUpdateMutation<T>({ endpoint, ...options }),
    
    useDelete: (options?: Partial<UseMutationOptions<void>>) =>
      useDeleteMutation({ endpoint, ...options }),
  }
}

