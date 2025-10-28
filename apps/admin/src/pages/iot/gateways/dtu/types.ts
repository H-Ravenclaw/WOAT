/**
 * DTU 网关类型定义
 */

import type { BaseGateway, ChildDevice } from '../components/GatewayBase'

export interface DtuGateway extends BaseGateway {
  uid?: string
  gatewayName?: string
  productCode?: string
  tenantName?: string
  switchTime?: string
  config?: {
    dataFormat?: 'ABCD' | 'BADC' | 'CDAB' | 'DCBA'
    [key: string]: any
  }
}

export interface DtuChildDevice extends ChildDevice {
  deviceSn: string // DTU 子设备：从站地址 (0-247)
  config?: {
    dataFormat: 'ABCD' | 'BADC' | 'CDAB' | 'DCBA'
    [key: string]: any
  }
  ctrlMode?: 'ON' | 'OFF'
}

