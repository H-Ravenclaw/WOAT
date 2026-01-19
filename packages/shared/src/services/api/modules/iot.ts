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
  list: (params?: SearchParams & { deviceTypes?: string | string[] }) => {
    const { deviceTypes, ...restParams } = params || {}
    const deviceTypeArray = deviceTypes
      ? (Array.isArray(deviceTypes) ? deviceTypes : [deviceTypes])
      : ['Child', 'Direct', 'Gateway']

    const finalParams: Record<string, any> = {
      name: "",
      code: "",
      status: "",
      productTypeId: "",
      ...restParams
    }

    deviceTypeArray.forEach((type, index) => {
      finalParams[`deviceTypes[${index}]`] = type
    })

    return apiClient.get<PaginatedData<any>>('/iot/product/view', { 
      params: finalParams,
      paramsSerializer: {
        encode: (value: string) => encodeURIComponent(value) // 完整编码，包括方括号
      }
    })
  },
  getAll: () => apiClient.get<any[]>('/iot/product/list'),
  listByType: (deviceType?: string) => 
    apiClient.get<any[]>('/iot/product/listByType', { params: { deviceType } }),
  detail: (id: string | number) => apiClient.get<any>(`/iot/product/detail/${id}`),
  create: (data: any) => apiClient.post<any>('/iot/product/saveOrUpdate', data),
  update: (data: any) => apiClient.post<any>('/iot/product/saveOrUpdate', data),
  delete: (ids: (string | number)[]) => apiClient.post<void>('/iot/product/del', ids),
  switchStatus: (id: string | number, status: 'enabled' | 'disabled') => 
    apiClient.post<void>(`/iot/product/switch/${id}/${status}`),
  
  // 产品模型
  getModel: (productId: string | number) => apiClient.get<any>(`/iot/product/model/${productId}`),
  updateModel: (productId: string | number, model: any) => 
    apiClient.post<void>('/iot/product/model', { productId, model }),
  
  // 获取解析器列表
  getResolvers: () => apiClient.get<any[]>('/iot/product/resolvers'),
  
  // 获取设备类型列表
  getDeviceTypes: () => apiClient.get<any[]>('/iot/product/deviceTypes'),
  
  // 获取产品指令集（所有功能和事件指令的汇总）
  getCommands: (productId: string | number) => 
    apiClient.get<any[]>('/iot/product/commands', { params: { productId } })
}

// ========================================
// 协议管理
// ========================================

export const protocolApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/protocol/view', { params }),
  getAll: () => apiClient.get<any[]>('/iot/protocol/list'),
  create: (data: any) => apiClient.post<any>('/iot/protocol/add', data),
  update: (data: any) => apiClient.post<any>('/iot/protocol/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/iot/protocol/del', { id }),
  
  // 获取协议指令列表（包含下行/上行配置模板）
  getApis: (params: { id: string | number, type?: 'func' | 'event' }) => 
    apiClient.get<any[]>('/iot/protocol/apis', { params }),
  
  // 获取协议配置元数据（用于动态表单渲染）
  getProtocolConfig: (params: { productId: string | number, type?: 'gateway' | 'child' }) => 
    apiClient.get<any[]>('/iot/protocol/listProtocolConfigByProductId', { params })
}

// ========================================
// 物模型属性管理
// ========================================

export const modelAttrApi = {
  list: (params: { productId: string | number, name?: string, field?: string }) => 
    apiClient.get<any[]>('/iot/modelAttr/list', { params }),
  detail: (id: string | number) => apiClient.get<any>(`/iot/modelAttr/detail/${id}`),
  create: (data: any) => apiClient.post<any>('/iot/modelAttr/saveOrUpdate', data),
  update: (data: any) => apiClient.post<any>('/iot/modelAttr/saveOrUpdate', data),
  delete: (ids: (string | number)[]) => apiClient.post<void>('/iot/modelAttr/del', ids),
  
  // 控制属性状态
  setCtrlStatus: (id: string | number, status: boolean) => 
    apiClient.post<void>('/iot/modelAttr/ctrlStatus', { id, status }),
  
  // 属性字典值管理
  getDictList: (params: { modelAttrId: string | number, dictName?: string }) => 
    apiClient.get<any>('/iot/modelAttr/dict/view', { params }),
  saveDict: (data: any) => apiClient.post<void>('/iot/modelAttr/dict/saveOrUpdate', data),
  deleteDict: (id: string | number) => apiClient.post<void>('/iot/modelAttr/dict/del', { id })
}

// ========================================
// 物模型 API 管理（功能和事件）
// ========================================

export const modelApiConfig = {
  list: (params: { productId: string | number, type: 'func' | 'event', protocol?: boolean, name?: string, code?: string }) => 
    apiClient.get<PaginatedData<any>>('/iot/modelApi/view', { params }),
  detail: (id: string | number) => apiClient.get<any>('/iot/modelApi/edit', { params: { id } }),
  create: (data: any) => apiClient.post<any>('/iot/modelApi/saveOrUpdate', data),
  update: (data: any) => apiClient.post<any>('/iot/modelApi/saveOrUpdate', data),
  delete: (ids: (string | number)[]) => apiClient.post<void>('/iot/modelApi/del', ids),
  
  // 设置为状态接口（控制状态/在线状态）
  setAsStatus: (productId: string | number, code: string) => 
    apiClient.post<void>('/iot/modelApi/asStatus', null, { params: { productId, code } })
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
// DTU网关管理
// ========================================

// DTU API 端点常量
export const DTU_API_ENDPOINTS = {
  VIEW: '/iot/dtu/view',
  SAVE_OR_UPDATE: '/iot/dtu/saveOrUpdate',
  DELETE: '/iot/dtu/del',
  DETAIL: '/iot/dtu/detail',
  PRODUCTS: '/iot/dtu/products'
} as const

export const dtuApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>(DTU_API_ENDPOINTS.VIEW, { params }),
  detail: (id: string | number) => apiClient.get<any>(`${DTU_API_ENDPOINTS.DETAIL}/${id}`),
  saveOrUpdate: (data: any) => apiClient.post<any>(DTU_API_ENDPOINTS.SAVE_OR_UPDATE, data),
  delete: (ids: (string | number)[]) => apiClient.post<void>(DTU_API_ENDPOINTS.DELETE, ids),
  
  // DTU特有
  getProducts: (deviceType?: string) => 
    apiClient.get<any[]>(DTU_API_ENDPOINTS.PRODUCTS, { params: { deviceType } })
}

// ========================================
// MQTT客户端管理
// ========================================

export const MQTT_API_ENDPOINTS = {
  VIEW: '/iot/mqtt/view',
  SAVE_OR_UPDATE: '/iot/mqtt/saveOrUpdate',
  DELETE: '/iot/mqtt/del',
  DETAIL: '/iot/mqtt/detail'
} as const

export const mqttApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>(MQTT_API_ENDPOINTS.VIEW, { params }),
  detail: (id: string | number) => apiClient.get<any>(`${MQTT_API_ENDPOINTS.DETAIL}/${id}`),
  saveOrUpdate: (data: any) => apiClient.post<any>(MQTT_API_ENDPOINTS.SAVE_OR_UPDATE, data),
  delete: (ids: (string | number)[]) => apiClient.post<void>(MQTT_API_ENDPOINTS.DELETE, ids)
}

// ========================================
// Modbus网关管理
// ========================================

export const MODBUS_API_ENDPOINTS = {
  VIEW: '/iot/modbus/view',
  SAVE_OR_UPDATE: '/iot/modbus/saveOrUpdate',
  DELETE: '/iot/modbus/del',
  DETAIL: '/iot/modbus/detail'
} as const

export const modbusApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>(MODBUS_API_ENDPOINTS.VIEW, { params }),
  detail: (id: string | number) => apiClient.get<any>(`${MODBUS_API_ENDPOINTS.DETAIL}/${id}`),
  saveOrUpdate: (data: any) => apiClient.post<any>(MODBUS_API_ENDPOINTS.SAVE_OR_UPDATE, data),
  delete: (ids: (string | number)[]) => apiClient.post<void>(MODBUS_API_ENDPOINTS.DELETE, ids)
}

// ========================================
// PLC设备管理
// ========================================

export const PLC_API_ENDPOINTS = {
  VIEW: '/iot/plc/view',
  SAVE_OR_UPDATE: '/iot/plc/saveOrUpdate',
  DELETE: '/iot/plc/del',
  DETAIL: '/iot/plc/detail'
} as const

export const plcApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>(PLC_API_ENDPOINTS.VIEW, { params }),
  detail: (id: string | number) => apiClient.get<any>(`${PLC_API_ENDPOINTS.DETAIL}/${id}`),
  saveOrUpdate: (data: any) => apiClient.post<any>(PLC_API_ENDPOINTS.SAVE_OR_UPDATE, data),
  delete: (ids: (string | number)[]) => apiClient.post<void>(PLC_API_ENDPOINTS.DELETE, ids)
}

// ========================================
// 设备分组管理
// ========================================

export const deviceGroupApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/deviceGroup/view', { params }),
  getTree: (productId?: string | number) => {
    const url = productId 
      ? `/iot/deviceGroup/tree?productId=${productId}`
      : '/iot/deviceGroup/tree'
    return apiClient.get<any[]>(url)
  },
  detail: (id: string | number) => apiClient.get<any>(`/iot/deviceGroup/detail/${id}`),
  saveOrUpdate: (data: any) => apiClient.post<any>('/iot/deviceGroup/saveOrUpdate', data),
  delete: (ids: (string | number)[]) => apiClient.post<void>('/iot/deviceGroup/del', ids)
}

// ========================================
// 大屏管理
// ========================================

export const dashboardApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/dashboard/view', { params }),
  detail: (id: string | number) => apiClient.get<any>(`/iot/dashboard/detail/${id}`),
  create: (data: any) => apiClient.post<any>('/iot/dashboard/saveOrUpdate', data),
  update: (data: any) => apiClient.post<any>('/iot/dashboard/saveOrUpdate', data),
  delete: (ids: (string | number)[]) => apiClient.post<void>('/iot/dashboard/del', ids),
  
  // 获取编辑数据
  getEditData: (id: string | number) => apiClient.get<any>(`/iot/dashboard/edit/${id}`),
  
  // 上传缩略图
  uploadThumbnail: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return apiClient.post<{ url: string }>('/common/upload/dashboard', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}

// ========================================
// 采集任务管理
// ========================================

export const collectTaskApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/collectTask/view', { params }),
  create: (data: any) => apiClient.post<any>('/iot/collectTask/add', data),
  update: (data: any) => apiClient.post<any>('/iot/collectTask/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/iot/collectTask/del', { id }),
  start: (id: string | number) => apiClient.post<void>('/iot/collectTask/start', { id }),
  stop: (id: string | number) => apiClient.post<void>('/iot/collectTask/stop', { id })
}

// ========================================
// 采集数据管理
// ========================================

export const collectDataApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/collectData/view', { params }),
  getPageList: (params: any) => apiClient.get<any>('/iot/collectData/pageList', { params }),
  export: (params: any, deviceName?: string) => {
    const fileName = deviceName ? `${deviceName}历史记录.xlsx` : 'collect_data.xlsx'
    return apiClient.download('/iot/collectData/export', fileName, { params })
  }
}

// ========================================
// AllSkyImager 专用接口
// ========================================

export const allSkyImagerApi = {
  // 获取最新数据
  getLatest: (params: any) => apiClient.get<any>('/skydata/getOne', { params }),
  
  // 当日数据查询
  getDayList: (params: any) => apiClient.get<any>('/skydata/dayList', { params }),
  
  // 历史数据查询 - 使用不同的接口
  getHistoryData: (params: any) => apiClient.get<any>('/skydata/page', { params }),
  
  // 导出数据 - 使用不同的接口
  exportData: (params: any, deviceName?: string) => {
    const fileName = '全天空成像仪历史数据.xlsx'
    // const fileName = deviceName ? `${deviceName}历史数据.xlsx` : 'allsky_imager_data.xlsx'
    return apiClient.download('/skydata/export/excel', fileName, { params })
  },

  // 导出当日图片（打包为压缩文件）
  exportTodayImages: (params: any, queryDate?: string) => {
    const suffix = queryDate ? `-${queryDate}` : ''
    const fileName = `全天空成像仪每日图片${suffix}.zip`
    return apiClient.download('/skydata/export/today-images', fileName, {
      params,
      timeout: 300000,
    })
  }
}

// ========================================
// 告警配置管理
// ========================================

export const alarmConfigApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/iot/warnConfig/view', { params }),
  create: (data: any) => apiClient.post<any>('/iot/warnConfig/add', data),
  update: (data: any) => apiClient.post<any>('/iot/warnConfig/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/iot/warnConfig/del', { id }),
  enable: (id: string | number) => apiClient.post<void>('/iot/warnConfig/enable', { id }),
  disable: (id: string | number) => apiClient.post<void>('/iot/warnConfig/disable', { id })
}

// ========================================
// 告警记录管理
// ========================================
// 已移至 alarmRecord.ts 模块

// ========================================
// 面板管理
// ========================================

export const panelApi = {
  getDevices: () => apiClient.get<any>('/iot/panels/devices'),
  getDetail: (deviceId: string | number) => 
    apiClient.get<any>('/iot/panels/detail', { params: { deviceId } })
}

// ========================================
// 统计分析
// ========================================

export const statisticsApi = {
  getChartsStatisticsData: (params: any) => 
    apiClient.get<any>('/iot/collectData/statistics', { params }),
  getCountData: (params: any) => 
    apiClient.post<any>('/iot/common/count/data', params),
  getModelKeyPoint: (uid: string) => 
    apiClient.get<any>('/iot/modelApi/getSize', { params: { uid } })
}

// ========================================
// 类型定义（向后兼容）
// ========================================

export interface DeviceAttr {
  field: string
  name: string
  value: any
  unit?: string
  type?: string
}

export interface DeviceData {
  id: string | number
  name: string
  uid: string
  status: string
  attrs: DeviceAttr[]
  [key: string]: any
}

export interface StatisticsData {
  field: string
  fieldName: string
  fileName?: string
  unit: string
  time: string
  averValue: number
  deviceName?: string
  address?: string
  [key: string]: any
}

export interface RecordEntry {
  collectTime: string
  record?: any[]
  records?: any[]
  timestamp?: string | number
  [field: string]: any
}

export interface RecordsResponse {
  records: RecordEntry[]
  total: number
  current?: number
  size?: number
  pages?: number
}

export interface RequestRecordsParams {
  uid: string
  startTime: string | number
  endTime: string | number
  fields?: string[]
  pageSize?: number
  pageNum?: number
  keyPoint?: string
  startTimestamp?: string | number
  endTimestamp?: string | number
  order?: 'asc' | 'desc'
  current?: number
  size?: number
}

export interface RequestStatisticsParams {
  uid: string
  field: string
  startTime?: string | number
  endTime?: string | number
  beginTime?: string | number
  interval?: string
  order?: 'asc' | 'desc'
}

// ========================================
// 向后兼容的统一接口
// ========================================

export const iotService = {
  // 设备相关方法
  getDeviceInfo: () => 
    deviceApi.list({ size: 99999, current: 1 }).then(response => {
      const devices = response.data?.records || []
      if (devices.length === 0) {
        throw new Error('没有可用的设备')
      }
      
      // 从URL参数中解析设备名
      const urlParams = new URLSearchParams(window.location.search)
      const params = urlParams.get('params')
      
      if (params) {
        try {
          // 解码设备名：decodeURIComponent -> atob (Base64解码)
          const deviceName = atob(decodeURIComponent(params))
          // console.log('解析到的设备名:', deviceName)
          
          // 在设备列表中查找匹配的设备
          const targetDevice = devices.find(device => 
            device.name === deviceName
          )
          
          if (targetDevice) {
            // console.log('找到目标设备:', targetDevice.name)
            return { ...response, data: targetDevice }
          } else {
            console.warn('未找到匹配的设备，使用第一个设备作为默认值')
          }
        } catch (error) {
          console.error('解析URL参数失败:', error)
          console.warn('解析失败，使用第一个设备作为默认值')
        }
      }
      
      // 如果没有URL参数或解析失败，返回第一个设备作为默认值
      return { ...response, data: devices[0] }
    }),
  getPanelDetail: (deviceId: string | number) => 
    panelApi.getDetail(deviceId),
  getModelKeyPoint: (uid: string) => 
    statisticsApi.getModelKeyPoint(uid),
  
  // 图表统计数据  
  getStatistics: (params: RequestStatisticsParams) => 
    statisticsApi.getChartsStatisticsData(params),
  
  // 历史记录
  getCollectDataPageList: (params: RequestRecordsParams) => 
    collectDataApi.getPageList(params),
  
  // 导出数据
  exportCollectData: (params: any, deviceName?: string) => 
    collectDataApi.export(params, deviceName),
  
  // AllSkyImager 专用方法
  getAllSkyImagerLatest: (params: any) =>
    allSkyImagerApi.getLatest(params),
  
  getAllSkyImagerDayList: (params: any) =>
    allSkyImagerApi.getDayList(params),
  
  getAllSkyImagerHistoryData: (params: any) =>
    allSkyImagerApi.getHistoryData(params),
  
  exportAllSkyImagerData: (params: any, deviceName?: string) =>
    allSkyImagerApi.exportData(params, deviceName),
  
  // 导出 AllSkyImager 当日图片
  exportAllSkyImagerTodayImages: (params: any, queryDate?: string) =>
    allSkyImagerApi.exportTodayImages(params, queryDate),
  
  // 获取实时设备列表
  getRealtimeDevices: (params?: SearchParams) => 
    deviceApi.list(params)
}

// 别名导出，兼容旧代码
export const iotApi = iotService