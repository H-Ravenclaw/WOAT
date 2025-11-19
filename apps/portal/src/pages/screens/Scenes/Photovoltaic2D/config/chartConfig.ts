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

export interface PageChartLayout {
  left: ChartConfig[]
  right: ChartConfig[]
}

// 光伏页面图表配置
export const photovoltaicChartConfig: PageChartLayout = {
  left: [
    {
      field: "bs001",
      chartType: "line",
      displayOptions: {
        showTitle: true,
        title: '当日温度趋势',
        containerClassName: 'myCustomChartContainer', // 你可以在对应样式文件里定义
        legendSymbolFilled: true // 实心圆
        // legend: {
        //   icon: 'path://M2 6 H6 V8 H2 Z M8 6 H12 V8 H8 Z M7 2 A5 5 0 1 0 7.0001 2 Z',
        //   itemWidth: 12,
        //   itemHeight: 12
        // }
      },
    },
    {
      field: "bs002", 
      chartType: "area",
      displayOptions: {
        showTitle: true,
        title: '当日湿度趋势',
        containerClassName: 'myCustomChartContainer', // 你可以在对应样式文件里定义
        legendSymbolFilled: true // 实心圆
      },
    },
    {
      field: "jk024", 
      chartType: "rose",
      fields: ["bs010", "bs011", "bs012", "bs003"],
      displayOptions: {
        showTitle: true,
        title: '气象数据',
        legend: { show: false },
        roseType: 'area',
        // legend: { left: 0, top: 'middle', orient: 'vertical' },
        // 这里的 series 会覆盖 IotChart 里的默认 rose series
        series: [{
          type: 'pie',
          roseType: 'area',
          center: ['60%', '52%'],
          radius: [0, 80],        // 适当增大外半径让形态更丰满
          padAngle: 3,             // 扇叶间距（角度间隙）
          itemStyle: {
            borderRadius: 20,       // 扇叶圆角
            borderWidth: 2,        // 视觉分隔线宽度
            borderColor: '#0b1224' // 分隔线颜色（建议用背景色，或透明黑）
          },
          label: { show: false },
          labelLine: {
            smooth: true,          // 圆滑引导线
            length: 8,
            length2: 10
          },
          emphasis: {
            scale: true,
            scaleSize: 8,
            itemStyle: { shadowBlur: 12, shadowColor: 'rgba(0,0,0,0.35)' }
          }
        }]
      }
    }
  ],
  right: [
    {
      field: "cloud_video", // 云量图视频
      contentType: "video",
      videoSrc: `${import.meta.env.BASE_URL}ui/6月8日云量图.mp4`
    },
    {
      field: "mixed_jk022_jk023", // 混合图表的唯一标识
      chartType: "mixed",
      compareFields: {
        upper: "bs006", 
        lower: "bs007"  
      },
    },
    {
      field: "jk025",
      chartType: 'bar',
      // 多字段横向条形图：这些字段将作为 Y 轴分类项展示
      fields: ["bs008", "bs009"],
      // 动态横向条形图配置：右侧显示数值、按数值实时排序
      displayOptions: {
        showTitle: true,
        title: 'PM2.5浓度 vs PM10浓度',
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
  ]
}
