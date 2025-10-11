/**
 * IoT设备管理API服务
 * 对应Demo项目的 /iot/* 接口
 */

import { apiClient } from './baseApi'
import type { ApiResponse, PaginatedData, PaginationParams } from '../../types'

// ===================================
// 类型定义
// ===================================

export interface Device {
  id: string
  name: string
  deviceKey: string
  uid?: string
  productId: string
  productName?: string
  status: 'online' | 'offline' | 'alarm'
  location?: string
  description?: string
  lastOnlineTime?: string
  createTime?: string
}

export interface Product {
  id: string
  name: string
  key: string
  type: 'gateway' | 'device'
  protocol: string
  description?: string
  status: 'enabled' | 'disabled'
  deviceCount?: number
  funcApis?: any[]
  eventApis?: any[]
}

export interface Protocol {
  id: string
  name: string
  type: 'mqtt' | 'http' | 'tcp' | 'modbus' | 'opcua'
  version: string
  port?: number
  description?: string
  status: 'enabled' | 'disabled'
}

export interface Gateway {
  id: string
  name: string
  sn: string
  ip: string
  port: number
  status: 'online' | 'offline'
  deviceCount?: number
  location?: string
  lastOnlineTime?: string
}

export interface RealtimeData {
  deviceId: string
  deviceName: string
  attrs?: Array<{
    field: string
    value: any
    unit?: string
    timestamp: string
  }>
  signals?: Array<{
    address: string
    value: any
    timestamp: string
  }>
  warns?: Array<{
    level: string
    content: string
    timestamp: string
  }>
}

// ===================================
// IoT API类
// ===================================

export class IotApi {

  // ===================================
  // 设备管理 (/iot/device/*)
  // ===================================

  async getDevices(params?: PaginationParams & {
    name?: string
    deviceKey?: string
    productId?: string
    status?: string
  }): Promise<ApiResponse<PaginatedData<Device>>> {
    return await apiClient.get('/iot/device/view', { params })
  }

  async getDeviceDetail(id: string): Promise<ApiResponse<Device>> {
    return await apiClient.get(`/iot/device/detail/${id}`)
  }

  async createDevice(data: Omit<Device, 'id' | 'createTime'>): Promise<ApiResponse<Device>> {
    return await apiClient.post('/iot/device/add', data)
  }

  async updateDevice(id: string, data: Partial<Device>): Promise<ApiResponse<Device>> {
    return await apiClient.post('/iot/device/edit', { ...data, id })
  }

  async deleteDevice(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/iot/device/del', { id })
  }

  // ===================================
  // 产品管理 (/iot/product/*)
  // ===================================

  async getProducts(params?: PaginationParams & {
    name?: string
    type?: string
    status?: string
  }): Promise<ApiResponse<PaginatedData<Product>>> {
    return await apiClient.get('/iot/product/view', { params })
  }

  async getProductDetail(id: string): Promise<ApiResponse<Product>> {
    return await apiClient.get(`/iot/product/detail/${id}`)
  }

  async createProduct(data: Omit<Product, 'id' | 'deviceCount'>): Promise<ApiResponse<Product>> {
    return await apiClient.post('/iot/product/add', data)
  }

  async updateProduct(id: string, data: Partial<Product>): Promise<ApiResponse<Product>> {
    return await apiClient.post('/iot/product/edit', { ...data, id })
  }

  async deleteProduct(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/iot/product/del', { id })
  }

  // ===================================
  // 协议管理 (/iot/protocol/*)
  // ===================================

  async getProtocols(params?: PaginationParams): Promise<ApiResponse<PaginatedData<Protocol>>> {
    return await apiClient.get('/iot/protocol/view', { params })
  }

  async createProtocol(data: Omit<Protocol, 'id'>): Promise<ApiResponse<Protocol>> {
    return await apiClient.post('/iot/protocol/add', data)
  }

  async updateProtocol(id: string, data: Partial<Protocol>): Promise<ApiResponse<Protocol>> {
    return await apiClient.post('/iot/protocol/edit', { ...data, id })
  }

  async deleteProtocol(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/iot/protocol/del', { id })
  }

  // ===================================
  // 网关管理 (/iot/gateway/*)
  // ===================================

  async getGateways(params?: PaginationParams): Promise<ApiResponse<PaginatedData<Gateway>>> {
    return await apiClient.get('/iot/gateway/view', { params })
  }

  async createGateway(data: Omit<Gateway, 'id' | 'deviceCount' | 'lastOnlineTime'>): Promise<ApiResponse<Gateway>> {
    return await apiClient.post('/iot/gateway/add', data)
  }

  async updateGateway(id: string, data: Partial<Gateway>): Promise<ApiResponse<Gateway>> {
    return await apiClient.post('/iot/gateway/edit', { ...data, id })
  }

  async deleteGateway(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/iot/gateway/del', { id })
  }

  // ===================================
  // 实时数据 (/iot/panels/*)
  // ===================================

  async getDeviceRealtime(deviceId: string): Promise<ApiResponse<RealtimeData>> {
    return await apiClient.get(`/iot/panels/detail?deviceId=${deviceId}`)
  }

  async getRealtimeDevices(params?: any): Promise<ApiResponse<PaginatedData<Device>>> {
    return await apiClient.get('/iot/panels/devices', { params })
  }

  // ===================================
  // 数据采集 (/iot/collectData/*)
  // ===================================

  async getCollectData(params?: {
    deviceId?: string
    startTime?: string
    endTime?: string
  }): Promise<ApiResponse<any[]>> {
    return await apiClient.get('/iot/collectData/view', { params })
  }

  async exportCollectData(params?: any): Promise<void> {
    return await apiClient.download('/iot/collectData/export', 'collect-data.xlsx')
  }
}

// ===================================
// 导出实例
// ===================================

export const iotApi = new IotApi()
export default iotApi
