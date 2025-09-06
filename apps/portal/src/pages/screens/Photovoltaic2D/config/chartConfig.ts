export interface ChartConfig {
  field: string
  chartType?: 'line' | 'area' | 'bar' | 'pie' | 'rose' | 'graph' | 'mixed'
  preset?: string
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

export interface PageChartLayout {
  left: ChartConfig[]
  right: ChartConfig[]
}

// 光伏页面图表配置
export const photovoltaicChartConfig: PageChartLayout = {
  left: [
    {
      field: "jk022",
      chartType: "line"
    },
    {
      field: "jk023", 
      chartType: "area"
    },
    {
      field: "jk024", 
      chartType: "rose"
    }
  ],
  right: [
    {
      field: "mixed_jk022_jk023", // 混合图表的唯一标识
      chartType: "mixed",
      compareFields: {
        upper: "jk022", 
        lower: "jk023"  
      }
    },
    {
      field: "jk025",
      chartType: 'bar',
      // 多字段横向条形图：这些字段将作为 Y 轴分类项展示
      fields: ["jk025", "jk026", "jk027", "jk028"],
      // 动态横向条形图配置：右侧显示数值、按数值实时排序
      displayOptions: {
        orientation: 'horizontal',
        showValueLabel: true,
        realtimeSort: true,
        animationDurationUpdate: 800,
        animationEasingUpdate: 'linear',
        barWidth: 24
      }
    }
  ]
}
