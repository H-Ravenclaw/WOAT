import { IotDataFormatConfig } from '@shared/charts/utils'

/**
 * Photovoltaic2D 页面的字段格式化配置
 */
export const photovoltaicFormatConfig: IotDataFormatConfig = {
  defaultDecimalPlaces: 1,
  fieldSpecificConfig: {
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
