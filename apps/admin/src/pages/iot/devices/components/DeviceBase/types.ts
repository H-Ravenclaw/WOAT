/**
 * 设备基础类型定义
 * 适用于所有设备类型（DTU、MQTT、Modbus、PLC）
 */

export interface BaseDevice {
  id: string | number
  name: string                // 设备名称
  deviceSn: string           // 设备编号
  productId?: string | number // 所属产品ID
  productCode?: string       // 产品代码
  productName?: string       // 产品名称
  deviceTypeId?: string | number // 设备类型ID
  deviceTypeName?: string    // 设备类型名称
  deviceGroupId?: string | number // 所属分组ID
  deviceGroupName?: string   // 分组名称
  pid?: string | number      // 父设备ID（网关ID）
  pname?: string            // 父设备名称（网关名称）
  status?: 'online' | 'offline' | string  // 在线状态
  switchTime?: string        // 上下线时间
  userId?: string | number   // 所属用户ID
  userName?: string          // 所属用户名称
  address?: string           // 设备地址
  lon?: number              // 经度
  lat?: number              // 纬度
  remark?: string           // 备注
  createTime?: string       // 创建时间
  updateTime?: string       // 更新时间
  
  // 设备特有字段（可选，由具体设备类型扩展）
  [key: string]: any
}

/**
 * 设备类型枚举
 */
export enum DeviceType {
  DTU = 'DTU',
  MQTT = 'MQTT',
  MODBUS = 'Modbus',
  PLC = 'PLC'
}

/**
 * 设备类型标签映射
 */
export const DeviceTypeLabels: Record<DeviceType, string> = {
  [DeviceType.DTU]: 'DTU网关设备',
  [DeviceType.MQTT]: 'MQTT网关设备',
  [DeviceType.MODBUS]: 'Modbus网关设备',
  [DeviceType.PLC]: 'PLC网关设备'
}

