/**
 * IoT 相关常量定义
 */

// 数据类型选项
export const IOT_DATA_TYPES = [
  { label: 'string(字符串)', value: 'string' },
  { label: 'boolean(布尔类型)', value: 'boolean' },
  { label: 'byte(字节)', value: 'byte' },
  { label: 'short(短整型)', value: 'short' },
  { label: 'int(整型)', value: 'int' },
  { label: 'long(长整型)', value: 'long' },
  { label: 'float(单精度)', value: 'float' },
  { label: 'double(双精度)', value: 'double' },
  { label: 'date(日期)', value: 'date' },
  { label: 'json(json类型)', value: 'json' },
]

// 属性类型选项
export const ATTR_TYPES = [
  { label: '读', value: 'R' },
  { label: '写', value: 'W' },
  { label: '读写', value: 'RW' },
]

// 触发方式选项
export const TRIGGER_MODES = [
  { label: '主动触发', value: 'active' },
  { label: '被动触发', value: 'passive' },
]

// 调试模式选项
export const DEBUG_OPTIONS = [
  { label: '是', value: true },
  { label: '否', value: false },
]

// 功能类型选项
export const FUNC_TYPES = [
  { label: '读', value: 'R' },
  { label: '写', value: 'W' },
  { label: '读写', value: 'RW' },
]

// 产品类型
export const PRODUCT_TYPES = [
  { label: '网关产品', value: 'gateway' },
  { label: '设备产品', value: 'device' },
]

// 设备类型
export const DEVICE_TYPES = [
  { label: '网关设备', value: 'Gateway' },
  { label: '直连设备', value: 'Direct' },
  { label: '子设备', value: 'Child' },
]

// 控制模式
export const CONTROL_MODES = [
  { label: '通用控制', value: 'COMMON' },
  { label: '点位控制', value: 'POINT' },
  { label: '批量控制', value: 'BATCH' },
]

// 传输协议
export const TRANSPORT_PROTOCOLS = [
  { label: 'TCP', value: 'TCP' },
  { label: 'UDP', value: 'UDP' },
  { label: 'HTTP', value: 'HTTP' },
  { label: 'MQTT', value: 'MQTT' },
  { label: 'WebSocket', value: 'WebSocket' },
]

// 产品状态
export const PRODUCT_STATUS = [
  { label: '启用', value: 'enabled', color: 'success' },
  { label: '禁用', value: 'disabled', color: 'default' },
]
