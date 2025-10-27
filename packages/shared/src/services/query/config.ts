/**
 * TanStack Query 配置
 * 统一的查询客户端配置
 */

import { QueryClient, DefaultOptions } from '@tanstack/react-query'
import { message } from 'antd'

/**
 * 默认查询配置
 */
const queryConfig: DefaultOptions = {
  queries: {
    // 数据保鲜时间（5分钟内不会重新请求）
    staleTime: 5 * 60 * 1000,
    
    // 缓存时间（10分钟后清除缓存）
    gcTime: 10 * 60 * 1000,
    
    // 自动重试配置
    retry: (failureCount, error: any) => {
      // 客户端错误（4xx）不重试
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false
      }
      // 最多重试2次
      return failureCount < 2
    },
    
    // 重试延迟（指数退避）
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    
    // 窗口聚焦时重新获取数据
    refetchOnWindowFocus: false,
    
    // 网络重连时重新获取数据
    refetchOnReconnect: true,
    
    // 挂载时重新获取数据
    refetchOnMount: true,
  },
  mutations: {
    // 默认不重试 mutation
    retry: false,
    
    // 全局错误处理
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || '操作失败'
      message.error(errorMessage)
      console.error('Mutation error:', error)
    },
  },
}

/**
 * 创建查询客户端
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: queryConfig,
  })
}

/**
 * 导出默认查询客户端
 */
export const queryClient = createQueryClient()

/**
 * 查询键工厂
 * 统一管理查询键，避免重复和冲突
 */
export const queryKeys = {
  // 认证相关
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
    permissions: () => [...queryKeys.auth.all, 'permissions'] as const,
    menus: () => [...queryKeys.auth.all, 'menus'] as const,
  },
  
  // 用户管理
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.users.lists(), filters] as const,
    detail: (id: string | number) => [...queryKeys.users.all, 'detail', id] as const,
  },
  
  // 角色管理
  roles: {
    all: ['roles'] as const,
    lists: () => [...queryKeys.roles.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.roles.lists(), filters] as const,
    detail: (id: string | number) => [...queryKeys.roles.all, 'detail', id] as const,
  },
  
  // 机构管理
  orgs: {
    all: ['orgs'] as const,
    tree: () => [...queryKeys.orgs.all, 'tree'] as const,
    lists: () => [...queryKeys.orgs.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.orgs.lists(), filters] as const,
    detail: (id: string | number) => [...queryKeys.orgs.all, 'detail', id] as const,
  },
  
  // IoT 设备
  devices: {
    all: ['devices'] as const,
    lists: () => [...queryKeys.devices.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.devices.lists(), filters] as const,
    detail: (id: string | number) => [...queryKeys.devices.all, 'detail', id] as const,
    realtime: (uid: string) => [...queryKeys.devices.all, 'realtime', uid] as const,
  },
  
  // IoT 产品
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.products.lists(), filters] as const,
    detail: (id: string | number) => [...queryKeys.products.all, 'detail', id] as const,
  },
  
  // 字典数据
  dict: {
    all: ['dict'] as const,
    type: (type: string) => [...queryKeys.dict.all, type] as const,
  },
  
  // 通用列表查询（用于动态 endpoint）
  generic: {
    list: (endpoint: string, filters: any) => ['generic', endpoint, 'list', filters] as const,
    detail: (endpoint: string, id: string | number) => ['generic', endpoint, 'detail', id] as const,
  },
}

/**
 * 使查询失效的辅助函数
 */
export const invalidateQueries = {
  /**
   * 使所有用户查询失效
   */
  users: () => queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
  
  /**
   * 使所有角色查询失效
   */
  roles: () => queryClient.invalidateQueries({ queryKey: queryKeys.roles.all }),
  
  /**
   * 使所有机构查询失效
   */
  orgs: () => queryClient.invalidateQueries({ queryKey: queryKeys.orgs.all }),
  
  /**
   * 使所有设备查询失效
   */
  devices: () => queryClient.invalidateQueries({ queryKey: queryKeys.devices.all }),
  
  /**
   * 使所有产品查询失效
   */
  products: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  
  /**
   * 使通用列表查询失效
   */
  genericList: (endpoint: string) => 
    queryClient.invalidateQueries({ queryKey: ['generic', endpoint, 'list'] }),
}

