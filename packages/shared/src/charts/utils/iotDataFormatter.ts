import { DeviceAttr } from '../../services/iot'

/**
 * IoT 数据格式化配置
 */
export interface IotDataFormatConfig {
  /** 默认小数位数 */
  defaultDecimalPlaces: number
  /** 按字段类型配置小数位数 */
  fieldTypeConfig: Record<string, number>
  /** 按具体字段配置小数位数 */
  fieldSpecificConfig: Record<string, number>
}

/**
 * 默认 IoT 数据格式化配置
 */
export const defaultIotFormatConfig: IotDataFormatConfig = {
  defaultDecimalPlaces: 1,
  fieldTypeConfig: {
    // 温度类
    temperature: 1,
    temp: 1,
    // 湿度类
    humidity: 1,
    humi: 1,
    // 电压电流类
    voltage: 2,
    current: 2,
    power: 2,
    // 浓度类
    pm25: 0,
    pm10: 0,
    co2: 0,
    // 百分比类
    percent: 1,
    efficiency: 1,
  },
  fieldSpecificConfig: {
    // 具体字段配置，优先级最高
    'bs001': 1, // 温度
    'bs002': 1, // 湿度
    'bs003': 1, // 大气压力
    'bs004': 1, // 风速
    'bs005': 0, // 风向
    'bs006': 1, // 日降雨量
    'bs007': 1, // 蒸发量
    'bs008': 0, // PM2.5
    'bs009': 0, // PM10
    'bs010': 0, // 总辐射
    'bs011': 2, // 日照时数
    'bs012': 1, // 紫外辐射
  }
}

/**
 * 获取字段的小数位数配置
 */
export const getDecimalPlaces = (field: string, config: IotDataFormatConfig = defaultIotFormatConfig): number => {
  // 1. 优先使用具体字段配置
  if (config.fieldSpecificConfig[field] !== undefined) {
    return config.fieldSpecificConfig[field]
  }
  
  // 2. 尝试根据字段名匹配类型配置
  const fieldLower = field.toLowerCase()
  for (const [type, decimalPlaces] of Object.entries(config.fieldTypeConfig)) {
    if (fieldLower.includes(type)) {
      return decimalPlaces
    }
  }
  
  // 3. 使用默认配置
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
    }
  }
  
  return processedData
}
