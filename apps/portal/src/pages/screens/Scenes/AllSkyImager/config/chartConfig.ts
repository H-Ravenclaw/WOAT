export interface ChartConfig {
  field: string
  chartType?: 'line' | 'area' | 'bar' | 'pie' | 'rose' | 'graph' | 'mixed'
  preset?: string
  // 内容类型：'chart' 图表（默认）| 'video' 视频
  contentType?: 'chart' | 'video'
  // 视频源路径（当 contentType 为 'video' 时使用）
  videoSrc?: string
  // 混合图表的对比字段配置
  compareFields?: {
    upper: string  // 上方坐标系的字段
    lower: string  // 下方坐标系的字段
  }
  // 多字段配置（用于横向条形图等，将各字段作为 Y 轴分类项展示）
  fields?: string[]
  timeRange?: {
    value: number
    unit: 'day' | 'hour' | 'minute'
  }
  // 透传给图表工厂的显示配置（如条形图方向、排序、标签等）
  displayOptions?: any
  // 数值保留的小数位数（默认 1 位）
  decimalPlaces?: number
}

// AllSkyImager 图表配置 - 使用 /skydata/dayList 接口数据
export const temperatureLine: ChartConfig = {
  field: "thinCloudCover",
  chartType: "line",
  displayOptions: {
    showTitle: true,
    title: '当日薄云量趋势',
    containerClassName: 'myCustomChartContainer',
    legendSymbolFilled: true
  },
}
export const humilityArea: ChartConfig = {
  field: "thickCloudCover", 
  chartType: "area",
  displayOptions: {
    showTitle: true,
    title: '当日厚云量趋势',
    containerClassName: 'myCustomChartContainer',
    legendSymbolFilled: true
  },
}
export const rose: ChartConfig = {
  field: "illuminance",
  chartType: "rose",
  fields: ["thinCloudCover", "thickCloudCover", "illuminance"],
  displayOptions: {
    showTitle: true,
    title: '光照度实时信息',
    legend: { show: false },
    roseType: 'area'
  }
}
export const relevant: ChartConfig = {
  field: "mixed_illuminance_totalCloudCover",
  chartType: "mixed",
  compareFields: {
    upper: "illuminance",    // 光照度
    lower: "totalCloudCover"     // 总云量
  },
  displayOptions: {
    showTitle: true,
    title: '光照度 vs 总云量'
  }
}
export const contrast: ChartConfig = {
  field: "thinCloudCover",
  chartType: 'bar',
  fields: ["thinCloudCover", "thickCloudCover"],
  displayOptions: {
    showTitle: true,
    title: '薄云量 vs 厚云量',
    orientation: 'horizontal',
    showValueLabel: true,
    realtimeSort: true,
    animationDurationUpdate: 800,
    animationEasingUpdate: 'linear',
    barWidth: 24,
    yAxis: { position: 'left' },
    grid: { left: 70, right: 30, top: 40, bottom: 30 },
    legendPerField: true
  }
}