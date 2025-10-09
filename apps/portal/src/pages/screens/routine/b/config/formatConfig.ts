import { IotDataFormatConfig } from '@shared/charts/utils'

/**
 * Routine/b 页面的字段格式化配置
 */
export const routineBFormatConfig: IotDataFormatConfig = {
  defaultDecimalPlaces: 1,
  fieldSpecificConfig: {
    // 图表字段配置
    'hj001': 1, // 环境温度
    'hj002': 1, // 背板温度
    'hj003': 2, // 露点温度
    'hj004': 1, // 环境湿度
    'hj005': 1, // 大气压力
    'hj006': 0, // 倾斜总辐射
    'hj007': 0, // 水平散辐射
    'hj008': 0, // 水平直辐射
    'hj009': 0, // 水平总辐射
    'hj010': 0, // 风向
    'hj011': 1, // 风速
    'hj012': 1, // 2分钟平均风速
    'hj013': 1, // 10分钟平均风速
    'hj014': 0, // 峰值日照时数
    'hj015': 2, // 倾斜总日累计
    'hj016': 2, // 水平散日累计
    'hj017': 2, // 水平直日累计
    'hj018': 2, // 水平总日累计
    'hj019': 0, // GPS状态
    'hj020': 2, // 经度
    'hj021': 2, // 纬度
    'hj022': 0, // 年
    'hj023': 0, // 月
    'hj024': 0, // 日
    'hj025': 0, // 时
    'hj026': 0, // 分
    'hj027': 0, // 秒
    'hj028': 0, // 海拔
  }
}
