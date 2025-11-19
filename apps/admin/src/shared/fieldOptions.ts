/**
 * 表单字段通用选项配置
 * 统一管理重复的下拉选项，避免在多个页面中重复定义
 */

// ========================================
// 状态选项
// ========================================

/**
 * 通用状态选项（字符串类型）
 * 用于：用户管理、角色管理、产品管理等
 */
export const STATUS_OPTIONS = [
  { label: '启用', value: 'enabled' },
  { label: '禁用', value: 'disabled' }
]

/**
 * 布尔类型状态选项
 * 用于：告警配置、某些开关配置
 */
export const STATUS_BOOLEAN_OPTIONS = [
  { label: '启用', value: true },
  { label: '禁用', value: false }
]

// ========================================
// 告警相关选项
// ========================================

/**
 * 告警级别选项
 * 用于：告警配置、告警记录等
 */
export const ALARM_LEVEL_OPTIONS = [
  { label: '提示', value: 'info' },
  { label: '警告', value: 'warning' },
  { label: '错误', value: 'error' },
  { label: '严重', value: 'critical' }
]

/**
 * 告警级别配置（包含颜色和图标）
 */
export const ALARM_LEVEL_CONFIG = {
  info: { color: 'blue', text: '提示' },
  warning: { color: 'orange', text: '警告' },
  error: { color: 'red', text: '错误' },
  critical: { color: 'purple', text: '严重' }
} as const

/**
 * 通知渠道选项
 */
export const NOTIFY_CHANNEL_OPTIONS = [
  { label: '邮件', value: 'email' },
  { label: '短信', value: 'sms' },
  { label: '企业微信', value: 'wechat' },
  { label: '钉钉', value: 'dingtalk' },
  { label: '站内信', value: 'message' }
]

// ========================================
// 用户相关选项
// ========================================

/**
 * 性别选项
 */
export const GENDER_OPTIONS = [
  { label: '男', value: '1' },
  { label: '女', value: '2' },
  { label: '保密', value: '3' }
]

/**
 * 数据权限范围选项
 */
export const DATA_SCOPE_OPTIONS = [
  { label: '全部数据权限', value: '1' },
  { label: '自定义数据权限', value: '2' },
  { label: '本部门数据权限', value: '3' },
  { label: '本部门及以下数据权限', value: '4' },
  { label: '仅本人数据权限', value: '5' }
]

// ========================================
// 设备相关选项
// ========================================

/**
 * 设备类型选项（通用传感器）
 */
export const DEVICE_TYPE_OPTIONS = [
  { label: '温度传感器', value: 'temperature' },
  { label: '湿度传感器', value: 'humidity' },
  { label: '压力传感器', value: 'pressure' },
  { label: '流量计', value: 'flow' },
  { label: '电表', value: 'electricity' },
  { label: '水表', value: 'water' }
]

/**
 * 监测指标选项
 */
export const METRIC_OPTIONS = [
  { label: '温度值', value: 'temperature' },
  { label: '湿度值', value: 'humidity' },
  { label: '压力值', value: 'pressure' },
  { label: '流量值', value: 'flow' },
  { label: '电压', value: 'voltage' },
  { label: '电流', value: 'current' }
]

/**
 * 判断条件选项
 */
export const CONDITION_OPTIONS = [
  { label: '大于 >', value: 'gt' },
  { label: '小于 <', value: 'lt' },
  { label: '等于 =', value: 'eq' },
  { label: '大于等于 ≥', value: 'gte' },
  { label: '小于等于 ≤', value: 'lte' }
]

/**
 * 条件符号映射（用于显示）
 */
export const CONDITION_SYMBOL_MAP = {
  gt: '>',
  lt: '<',
  eq: '=',
  gte: '≥',
  lte: '≤'
} as const

// ========================================
// 配置相关选项
// ========================================

/**
 * 配置数据类型选项
 */
export const CONFIG_DATA_TYPE_OPTIONS = [
  { label: '字符串', value: 'string' },
  { label: '数字', value: 'number' },
  { label: '布尔值', value: 'boolean' },
  { label: 'JSON对象', value: 'json' }
]

/**
 * 配置分类选项
 */
export const CONFIG_CATEGORY_OPTIONS = [
  { label: '系统配置', value: 'system' },
  { label: '邮件配置', value: 'email' },
  { label: '短信配置', value: 'sms' },
  { label: '其他配置', value: 'other' }
]

// ========================================
// 是/否 通用选项
// ========================================

/**
 * 是/否选项（布尔值）
 */
export const YES_NO_OPTIONS = [
  { label: '是', value: true },
  { label: '否', value: false }
]

