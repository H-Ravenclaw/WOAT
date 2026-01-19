import { DeviceAttr } from '../../services'

/**
 * IoT 数据格式化配置
 */
export interface IotDataFormatConfig {
  /** 默认小数位数 */
  defaultDecimalPlaces: number
  /** 按具体字段配置小数位数 */
  fieldSpecificConfig: Record<string, number>
}

/**
 * 默认 IoT 数据格式化配置
 */
export const defaultIotFormatConfig: IotDataFormatConfig = {
  defaultDecimalPlaces: 1,
  fieldSpecificConfig: {}
}

/**
 * 获取字段的小数位数配置
 */
export const getDecimalPlaces = (field: string, config: IotDataFormatConfig = defaultIotFormatConfig): number => {
  // 优先使用具体字段配置
  if (config.fieldSpecificConfig[field] !== undefined) {
    return config.fieldSpecificConfig[field]
  }
  
  // 使用默认配置
  return config.defaultDecimalPlaces
}

/**
 * 格式化 IoT 设备属性的数值
 */
export const formatIotValue = (attr: DeviceAttr, config?: IotDataFormatConfig): DeviceAttr => {
  if (!attr.value || attr.value === '--' || attr.value === '') {
    return attr
  }
  
  const numValue = parseFloat(attr.value)
  if (!isFinite(numValue)) {
    return attr
  }
  
  const decimalPlaces = getDecimalPlaces(attr.field, config)
  const formattedValue = numValue.toFixed(decimalPlaces)
  
  return {
    ...attr,
    value: formattedValue
  }
}

/**
 * 批量格式化 IoT 设备属性数组
 */
export const formatIotAttrs = (attrs: DeviceAttr[], config?: IotDataFormatConfig): DeviceAttr[] => {
  return attrs.map(attr => formatIotValue(attr, config))
}

/**
 * 格式化 IoT 实时数据映射
 */
export const formatIotRealtimeMap = (
  realtimeMap: Record<string, DeviceAttr>, 
  config?: IotDataFormatConfig
): Record<string, DeviceAttr> => {
  const formatted: Record<string, DeviceAttr> = {}
  
  for (const [key, attr] of Object.entries(realtimeMap)) {
    formatted[key] = formatIotValue(attr, config)
  }
  
  return formatted
}

/**
 * 统一处理 WebSocket 实时数据
 * 包含数据转换、面板数据对比和格式化
 */
export const processWebSocketRealtimeData = (
  rawData: Record<string, any>,
  panelData?: Record<string, DeviceAttr>,
  config?: IotDataFormatConfig
): Record<string, DeviceAttr> => {
  const processedData: Record<string, DeviceAttr> = {}
  
  for (const [key, item] of Object.entries(rawData)) {
    if (item && typeof item === 'object') {
      // 1. 基础数据转换：signalOrField -> field
      const field = item.signalOrField || key
      
      // 2. 从面板数据中获取 name 和 unit
      const panelInfo = panelData?.[key]
      const name = panelInfo?.name || item.name || key
      const unit = panelInfo?.unit || item.unit || ''
      
      // 3. 构建 DeviceAttr 对象
      const deviceAttr: DeviceAttr = {
        ...item,
        field,
        name,
        unit
      }
      
      // 4. 格式化数值
      processedData[key] = formatIotValue(deviceAttr, config)
    } else if (typeof item !== 'undefined' && item !== null) {
      // 支持简单键值结构，例如 { temperature: '25.3', image1Url: '/file/xxx' }
      const field = key

      const panelInfo = panelData?.[field]
      const name = panelInfo?.name || field
      const unit = panelInfo?.unit || ''

      const deviceAttr: DeviceAttr = {
        field,
        name,
        unit,
        value: item,
      } as DeviceAttr

      processedData[key] = formatIotValue(deviceAttr, config)
    }
  }
  
  return processedData
}
