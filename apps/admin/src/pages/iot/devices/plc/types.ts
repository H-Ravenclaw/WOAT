/**
 * PLC设备类型定义
 */

import type { BaseDevice } from '../components/DeviceBase/types'

export interface PlcDevice extends BaseDevice {
  // PLC设备特有字段可以在这里扩展
  deviceType: 'PLC'
}

