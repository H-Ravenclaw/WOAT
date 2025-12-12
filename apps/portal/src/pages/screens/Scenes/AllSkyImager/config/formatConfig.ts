import { IotDataFormatConfig } from '@shared'

/**
 * Routine/b 页面的字段格式化配置
 */
export const routineBFormatConfig: IotDataFormatConfig = {
  defaultDecimalPlaces: 1,
  fieldSpecificConfig: {
    // 图表字段配置
    'a1': 1, // 环境温度
    'a2': 1, // 背板温度
    'a3': 2, // 露点温度
    'a4': 1, // 环境湿度
    'a5': 1, // 大气压力
    'a6': 0, // 倾斜总辐射
    'a7': 0, // 水平散辐射
    'a8': 0, // 水平直辐射
    'a9': 2, // 水平总辐射
    'a10': 2, // 风向
    'a11': 1, // 风速
    'a12': 1, // 2分钟平均风速
    'a13': 1, // 10分钟平均风速
    'a14': 0, // 峰值日照时数
    'a15': 0, // 峰值日照时数
  }
}
