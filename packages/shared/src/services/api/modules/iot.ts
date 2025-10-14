/**
 * IoT物联网相关API
 */

import { apiClient } from '../client'
import type { PaginatedData, SearchParams } from '../../../types'

// ========================================
// 设备管理
// ========================================

export const deviceApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/device/view', { params }),
  detail: (id: string | number) => apiClient.get<any>(`/iot/device/detail/${id}`),
  create: (data: any) => apiClient.post<any>('/iot/device/add', data),
  update: (data: any) => apiClient.post<any>('/iot/device/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/iot/device/del', { id }),
  
  // 设备操作
  enable: (id: string | number) => apiClient.post<void>('/iot/device/enable', { id }),
  disable: (id: string | number) => apiClient.post<void>('/iot/device/disable', { id }),
  reboot: (id: string | number) => apiClient.post<void>('/iot/device/reboot', { id }),
  
  // 设备数据
  getRealtimeData: (deviceId: string | number) => apiClient.get<any>(`/iot/device/realtime/${deviceId}`),
  getHistoryData: (deviceId: string | number, params: any) => 
    apiClient.get<PaginatedData<any>>(`/iot/device/history/${deviceId}`, { params }),
  
  // 设备指令
  sendCommand: (deviceId: string | number, command: any) => 
    apiClient.post<any>('/iot/device/command', { deviceId, ...command })
}

// ========================================
// 产品管理
// ========================================

export const productApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/product/view', { params }),
  getAll: () => apiClient.get<any[]>('/iot/product/list'),
  detail: (id: string | number) => apiClient.get<any>(`/iot/product/detail/${id}`),
  create: (data: any) => apiClient.post<any>('/iot/product/add', data),
  update: (data: any) => apiClient.post<any>('/iot/product/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/iot/product/del', { id }),
  
  // 产品模型
  getModel: (productId: string | number) => apiClient.get<any>(`/iot/product/model/${productId}`),
  updateModel: (productId: string | number, model: any) => 
    apiClient.post<void>('/iot/product/model', { productId, model })
}

// ========================================
// 协议管理
// ========================================

export const protocolApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/protocol/view', { params }),
  getAll: () => apiClient.get<any[]>('/iot/protocol/list'),
  create: (data: any) => apiClient.post<any>('/iot/protocol/add', data),
  update: (data: any) => apiClient.post<any>('/iot/protocol/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/iot/protocol/del', { id })
}

// ========================================
// 网关管理
// ========================================

export const gatewayApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/gateway/view', { params }),
  detail: (id: string | number) => apiClient.get<any>(`/iot/gateway/detail/${id}`),
  create: (data: any) => apiClient.post<any>('/iot/gateway/add', data),
  update: (data: any) => apiClient.post<any>('/iot/gateway/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/iot/gateway/del', { id }),
  
  // 网关操作
  restart: (id: string | number) => apiClient.post<void>('/iot/gateway/restart', { id }),
  getStatus: (id: string | number) => apiClient.get<any>(`/iot/gateway/status/${id}`),
  
  // 子设备管理
  getChildDevices: (gatewayId: string | number) => 
    apiClient.get<any[]>(`/iot/gateway/children/${gatewayId}`),
  addChildDevice: (gatewayId: string | number, deviceId: string | number) => 
    apiClient.post<void>('/iot/gateway/child/add', { gatewayId, deviceId }),
  removeChildDevice: (gatewayId: string | number, deviceId: string | number) => 
    apiClient.post<void>('/iot/gateway/child/remove', { gatewayId, deviceId })
}

// ========================================
// 数据采集
// ========================================

export const collectApi = {
  // 采集任务
  listTasks: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/collectTask/view', { params }),
  createTask: (data: any) => apiClient.post<any>('/iot/collectTask/add', data),
  updateTask: (data: any) => apiClient.post<any>('/iot/collectTask/edit', data),
  deleteTask: (id: string | number) => apiClient.post<void>('/iot/collectTask/del', { id }),
  startTask: (id: string | number) => apiClient.post<void>('/iot/collectTask/start', { id }),
  stopTask: (id: string | number) => apiClient.post<void>('/iot/collectTask/stop', { id }),
  
  // 采集数据
  listData: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/collectData/view', { params }),
  exportData: (params: any) => apiClient.download('/iot/collectData/export', 'collect_data.xlsx', { params })
}

// ========================================
// 告警管理
// ========================================

export const alarmApi = {
  // 告警配置
  listConfigs: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/warnConfig/view', { params }),
  createConfig: (data: any) => apiClient.post<any>('/iot/warnConfig/add', data),
  updateConfig: (data: any) => apiClient.post<any>('/iot/warnConfig/edit', data),
  deleteConfig: (id: string | number) => apiClient.post<void>('/iot/warnConfig/del', { id }),
  enableConfig: (id: string | number) => apiClient.post<void>('/iot/warnConfig/enable', { id }),
  disableConfig: (id: string | number) => apiClient.post<void>('/iot/warnConfig/disable', { id }),
  
  // 告警记录
  listRecords: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/warnRecord/view', { params }),
  confirmRecord: (id: string | number) => apiClient.post<void>('/iot/warnRecord/confirm', { id }),
  batchConfirm: (ids: (string | number)[]) => apiClient.post<void>('/iot/warnRecord/batchConfirm', { ids }),
  
  // 告警统计
  statistics: (params: any) => apiClient.get<any>('/iot/warnRecord/statistics', { params })
}
