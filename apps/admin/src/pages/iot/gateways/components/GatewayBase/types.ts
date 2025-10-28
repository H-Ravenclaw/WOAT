/**
 * 网关管理共享类型定义
 */

export interface BaseGateway {
  id: string | number
  name: string
  deviceSn: string
  productId: string | number
  productName?: string
  productCode?: string
  gatewayName?: string
  deviceGroupId?: string | number
  deviceGroupName?: string
  status: 'online' | 'offline'
  config?: Record<string, any>
  createTime?: string
  switchTime?: string
  tenantName?: string
  userName?: string
  address?: string
  lon?: number
  lat?: number
}

export interface ChildDevice {
  id: string | number
  name: string
  deviceSn: string
  pid: string | number
  productId: string | number
  productName?: string
  productCode?: string
  deviceGroupId?: string | number
  deviceGroupName?: string
  status: 'online' | 'offline'
  config?: Record<string, any>
  createTime?: string
  switchTime?: string
  address?: string
}

