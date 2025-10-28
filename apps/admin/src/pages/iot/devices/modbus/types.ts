/**
 * Modbus设备类型定义
 */

import type { BaseDevice } from '../components/DeviceBase/types'

export interface ModbusDevice extends BaseDevice {
  // Modbus设备特有字段可以在这里扩展
  deviceType: 'Modbus'
}

