import { IotDataFormatConfig } from '@shared'

/**
 * Routine/b 页面的字段格式化配置
 */
export const routineBFormatConfig: IotDataFormatConfig = {
  defaultDecimalPlaces: 1,
  fieldSpecificConfig: {
    // 图表字段配置
    'zy001': 1, // 环境温度
    'zy002': 1, // 环境湿度
    'zy003': 1, // 大气压力
    'zy004': 1, // 风速
    'zy005': 0, // 风向
    'zy006': 1, // 日降水量
    'zy007': 1, // 蒸发量
    'zy008': 1, // 土壤温度
    'zy009': 0, // 总辐射
    'zy010': 2, // 总辐射日累计
    'zy011': 2, // 日照时数
  }
}
