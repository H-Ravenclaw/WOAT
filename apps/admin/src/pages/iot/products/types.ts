/**
 * 产品管理相关类型定义
 */

import type { BaseEntity } from '@shared'

export interface Product extends BaseEntity {
  name: string
  code: string
  key?: string // 兼容旧字段
  type: 'gateway' | 'device'
  productTypeId?: string
  typeName?: string
  deviceType?: 'Gateway' | 'Direct' | 'Child'
  deviceTypes?: string[]
  deviceTypeName?: string
  protocol: string
  protocolName?: string
  ctrlMode?: 'COMMON' | 'POINT' | 'BATCH'
  ctrlModeName?: string
  transportProtocol?: string
  transportProtocolName?: string
  gatewayName?: string
  deviceCount?: number
  status: 'enabled' | 'disabled'
  remark?: string
  attrs?: ModelAttribute[]
  createBy?: string | number  // 归属用户ID
  userName?: string            // 归属用户名称
}

export interface ModelAttribute {
  id: string
  name: string
  field: string
  dataType: string
  attrType: 'R' | 'W' | 'RW'
  defaultValue?: string
  unit?: string
  resolver?: string
  accuracy?: number
  gain?: number
  ctrlStatus?: boolean
  origin?: 'Protocol' | 'Custom'
  remark?: string
  productId?: string | number
}

export interface ModelApi {
  id?: string | number
  name: string
  code: string
  type: 'func' | 'event'
  funcType?: 'R' | 'W' | 'RW'
  triggerMode: 'active' | 'passive'
  debug?: boolean
  direct?: string
  remark?: string
  productId?: string | number
  protocolId?: string | number
  asStatus?: boolean
  downConfig?: DirectiveConfig[]
  upConfig?: DirectiveConfig[]
}

// 指令配置（下行/上行）
export interface DirectiveConfig {
  protocolAttrName?: string
  protocolAttrField?: string
  attrName?: string
  dataType?: string
  protocolDataType?: string
  value?: string
  remark?: string
  options?: Array<{ label: string; value: string; extra?: string }>
}

// 指令集项
export interface CommandItem {
  apiName: string
  apiCode?: string
  commandValue: string
  remark?: string
  apiTypeName?: string
  type?: 'func' | 'event'
}
