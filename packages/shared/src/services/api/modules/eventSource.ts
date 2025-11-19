/**
 * 事件源 API 服务
 */

import { apiClient } from '../client'
import type { ApiResponse, PaginatedResponse, PaginationParams } from '../types'

export interface EventSource {
  id: string | number
  name: string
  type: string
  typeName?: string
  cron?: string
  productIds?: (string | number)[]
  productNames?: string[]
  deviceGroupIds?: (string | number)[]
  deviceGroupNames?: string[]
  status: 'enabled' | 'disabled'
  statusName?: string
  reason?: string
  hasBindLinkage?: boolean
  tenantId?: string | number
  tenantName?: string
  userId?: string | number
  userName?: string
  createTime?: string
  updateTime?: string
}

export interface EventSourceCreateParams {
  name: string
  type: string
  cron?: string
  productIds: (string | number)[]
  deviceGroupIds: (string | number)[]
  createBy?: string | number  // 创建人/所属用户
}

export interface EventSourceUpdateParams extends EventSourceCreateParams {
  id: string | number
  hasBindLinkage?: boolean
}

export interface EventSourceSearchParams extends PaginationParams {
  current?: number
  size?: number
  name?: string
  status?: 'enabled' | 'disabled'
  productId?: string | number
  deviceGroupId?: string | number
}

/**
 * 事件源 API
 */
export const eventSourceApi = {
  /**
   * 分页查询事件源列表
   */
  list: (params?: EventSourceSearchParams) => 
    apiClient.get<PaginatedResponse<EventSource>>('/iot/eventSource/view', { params }),

  /**
   * 获取事件源详情
   */
  detail: (id: string | number) => 
    apiClient.get<ApiResponse<EventSource>>(`/iot/eventSource/edit`, { params: { id } }),

  /**
   * 新增事件源
   */
  create: (data: EventSourceCreateParams) => 
    apiClient.post<ApiResponse<any>>('/iot/eventSource/saveOrUpdate', data),

  /**
   * 更新事件源
   */
  update: (data: EventSourceUpdateParams) => 
    apiClient.post<ApiResponse<any>>('/iot/eventSource/saveOrUpdate', data),

  /**
   * 删除事件源
   */
  delete: (ids: (string | number)[]) => 
    apiClient.post<ApiResponse<any>>('/iot/eventSource/del', ids),

  /**
   * 启用事件源
   */
  enable: (id: string | number) => 
    apiClient.get<ApiResponse<any>>(`/iot/eventSource/switch/enabled`, { params: { id } }),

  /**
   * 停用事件源
   */
  disable: (id: string | number) => 
    apiClient.get<ApiResponse<any>>(`/iot/eventSource/switch/disabled`, { params: { id } }),

  /**
   * 获取事件源类型列表
   */
  getTypes: () => 
    apiClient.get<ApiResponse<Array<{ label: string; value: string }>>>('/iot/eventSource/types'),

  /**
   * 获取设备组树形列表（用于事件源）
   */
  getDeviceGroups: () => 
    apiClient.get<ApiResponse<any[]>>('/iot/eventSource/deviceGroups'),
}

