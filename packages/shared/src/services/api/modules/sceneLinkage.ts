/**
 * 场景联动 API 服务
 */

import { apiClient } from '../client'
import type { ApiResponse, PaginatedResponse, PaginationParams } from '../types'

export interface SceneLinkage {
  id: string | number
  name: string
  eventSourceId?: string | number
  eventSourceName?: string
  eventSourceStatus?: string
  eventSourceStatusName?: string
  status: 'enabled' | 'disabled'
  statusName?: string
  tenantId?: string | number
  tenantName?: string
  userId?: string | number
  userName?: string
  createTime?: string
  updateTime?: string
  items?: LinkageItem[]
}

export interface LinkageItem {
  id?: string | number
  linkageId?: string | number
  name?: string
  remark?: string
  deviceGroupIds?: (string | number)[]
  conditions: ConditionGroup[]
  actions: Action[]
}

export interface ConditionGroup {
  logical?: 'and' | 'or'
  items: Condition[]
}

export interface Condition {
  id?: string | number
  logical?: 'and' | 'or'
  productId?: string | number
  productName?: string
  uid?: string
  deviceId?: string | number
  deviceName?: string
  linkedId?: string | number
  linkedName?: string
  typeValue?: string
  typeName?: string
  type?: string
  operator?: string
  operatorName?: string
  value?: string | number
  dataType?: string
  direct?: string
  mergeValue?: string[]
}

export interface Action {
  id?: string | number
  productId?: string | number
  productName?: string
  uid?: string
  deviceId?: string | number
  deviceName?: string
  linkedId?: string | number
  linkedName?: string
  typeValue?: string
  typeName?: string
  type?: string
  value?: string | number
  mergeValue?: string[]
}

export interface SceneLinkageCreateParams {
  name: string
  eventSourceId: string | number
  createBy?: string | number  // 创建人/所属用户
}

export interface SceneLinkageUpdateParams extends SceneLinkageCreateParams {
  id: string | number
}

export interface SceneLinkageSearchParams extends PaginationParams {
  current?: number
  size?: number
  name?: string
  productId?: string | number
  eventSourceId?: string | number
}

/**
 * 场景联动 API
 */
export const sceneLinkageApi = {
  /**
   * 分页查询场景联动列表
   */
  list: (params?: SceneLinkageSearchParams) => 
    apiClient.get<PaginatedResponse<SceneLinkage>>('/iot/linkage/view', { params }),

  /**
   * 获取场景联动详情（含规则配置）
   */
  detail: (id: string | number) => 
    apiClient.get<ApiResponse<SceneLinkage>>(`/iot/linkage/detail`, { params: { id } }),

  /**
   * 获取场景联动基本信息
   */
  getBasicInfo: (id: string | number) => 
    apiClient.get<ApiResponse<SceneLinkage>>(`/iot/linkage/edit`, { params: { id } }),

  /**
   * 新增场景联动
   */
  create: (data: SceneLinkageCreateParams) => 
    apiClient.post<ApiResponse<any>>('/iot/linkage/saveOrUpdate', data),

  /**
   * 更新场景联动
   */
  update: (data: SceneLinkageUpdateParams) => 
    apiClient.post<ApiResponse<any>>('/iot/linkage/saveOrUpdate', data),

  /**
   * 删除场景联动
   */
  delete: (ids: (string | number)[]) => 
    apiClient.post<ApiResponse<any>>('/iot/linkage/del', ids),

  /**
   * 启用/停用场景联动
   */
  switch: (id: string | number, status: 'enabled' | 'disabled') => 
    apiClient.post<ApiResponse<any>>('/iot/linkage/switch', { id, status }),

  /**
   * 获取可用的事件源列表
   */
  getSources: () => 
    apiClient.get<ApiResponse<any[]>>('/iot/linkage/sources'),

  /**
   * 根据联动ID获取产品列表
   */
  getProductsByLinkageId: (id: string | number) => 
    apiClient.get<ApiResponse<any[]>>(`/iot/linkage/listProductByLinkageId`, { params: { id } }),

  /**
   * 获取设备组树形列表（用于联动项）
   */
  getDeviceGroupTree: (id?: string | number) => 
    apiClient.get<ApiResponse<any[]>>(`/iot/linkage/listDeviceGroupTree`, { params: { id: id || '' } }),

  /**
   * 根据产品ID获取事件列表（用于条件配置）
   */
  getEventsByProductId: (productId: string | number) => 
    apiClient.get<ApiResponse<any[]>>(`/iot/linkage/listEventByProductId`, { params: { productId } }),

  /**
   * 根据产品ID获取动作列表（用于动作配置）
   */
  getActionsByProductId: (productId: string | number) => 
    apiClient.get<ApiResponse<any[]>>(`/iot/linkage/listActionByProductId`, { params: { productId } }),

  /**
   * 根据产品和设备组获取设备列表（用于条件配置）
   */
  getDevicesByProductAndGroups: (productId: string | number, deviceGroupIds?: string) => 
    apiClient.get<ApiResponse<any[]>>(`/iot/linkage/listDeviceByProductAndDeviceGroupIds`, { 
      params: { productId, deviceGroupIds: deviceGroupIds || '' } 
    }),

  /**
   * 获取动作执行设备列表
   */
  getActionDevices: (productId: string | number, linkageId: string | number, deviceGroupIds?: string) => 
    apiClient.get<ApiResponse<any[]>>(`/iot/linkage/listDeviceOfAction`, { 
      params: { productId, linkageId, deviceGroupIds: deviceGroupIds || '' } 
    }),

  /**
   * 获取操作符列表
   */
  getOperators: () => 
    apiClient.get<ApiResponse<any[]>>('/iot/linkage/operators'),

  /**
   * 保存或更新联动项
   */
  saveOrUpdateItem: (data: LinkageItem) => 
    apiClient.post<ApiResponse<any>>('/iot/linkage/saveOrUpdateItem', data),

  /**
   * 获取联动项详情
   */
  getItemDetail: (id: string | number) => 
    apiClient.get<ApiResponse<LinkageItem>>('/iot/linkage/detailItemById', { params: { id } }),

  /**
   * 删除联动项
   */
  deleteItem: (ids: (string | number)[]) => 
    apiClient.post<ApiResponse<any>>('/iot/linkage/delItem', ids),
}

