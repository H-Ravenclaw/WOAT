import { IotDataFormatConfig } from '@shared'

/**
 * Routine/b 页面的字段格式化配置
 */
export const routineBFormatConfig: IotDataFormatConfig = {
  defaultDecimalPlaces: 1,
  fieldSpecificConfig: {
    // 图表字段配置
    'ys1': 1, // 温度
    'ys2': 1, // 湿度
    'ys3': 1, // 气压
    'ys4': 0, // 风向
    'ys5': 1, // 风速
    'ys6': 1, // 日降雨量
  }
}
