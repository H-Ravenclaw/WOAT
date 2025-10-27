/**
 * 产品管理相关常量
 */

// 数据类型选项
export const DATA_TYPE_OPTIONS = [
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
export const ATTR_TYPE_OPTIONS = [
  { label: '读', value: 'R' },
  { label: '写', value: 'W' },
  { label: '读写', value: 'RW' },
]

// 触发方式选项
export const TRIGGER_MODE_OPTIONS = [
  { label: '主动触发', value: 'active' },
  { label: '被动触发', value: 'passive' },
]

// 调试模式选项
export const DEBUG_OPTIONS = [
  { label: '是', value: true },
  { label: '否', value: false },
]

// 功能类型选项
export const FUNC_TYPE_OPTIONS = [
  { label: '读', value: 'R' },
  { label: '写', value: 'W' },
  { label: '读写', value: 'RW' },
]

// 设备类型映射
export const DEVICE_TYPE_MAP: Record<string, { color: string; text: string }> = {
  Gateway: { color: 'purple', text: '边缘网关' },
  Direct: { color: 'blue', text: '直连设备' },
  Child: { color: 'green', text: '子设备' }
}

// 控制模式映射
export const CTRL_MODE_MAP: Record<string, string> = {
  COMMON: '通用控制',
  POINT: '点位控制',
  BATCH: '批量控制'
}
