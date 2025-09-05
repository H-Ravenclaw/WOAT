# Charts 图表组件库

基于 ECharts 的 React 图表组件库，提供统一的图表解决方案，支持主题系统、预设配置和类型安全。

## 特性

- 🎨 **主题系统** - 内置多套主题，支持自定义主题
- ⚡ **预设配置** - 开箱即用的图表配置，避免重复代码
- 🔧 **配置工厂** - 灵活的配置生成器，支持链式调用
- 📱 **响应式** - 自动适配容器大小变化
- 🛡️ **类型安全** - 完整的 TypeScript 类型支持
- 🎯 **易于使用** - 简洁的 API 设计

## 安装

```bash
# 已集成在 @shared 包中
import { LineChart, GaugeChart, getPreset } from '@shared/charts'
```

## 快速开始

### 方式一：预设配置（推荐）

使用预设配置，一行代码搞定复杂图表：

```tsx
import { LineChart, getPreset } from '@shared/charts'

function MyChart() {
  const config = getPreset('photovoltaicTrend')
  
  return (
    <LineChart 
      {...config}
      data={chartData} 
    />
  )
}
```

### 方式二：直接配置

```tsx
import { LineChart } from '@shared/charts'

function MyChart() {
  return (
    <LineChart
      data={chartData}
      theme="dark"
      width="100%"
      height="300px"
      smooth={true}
      showSymbol={false}
      config={{
        legend: { bottom: 0 },
        grid: { left: 40, right: 40 }
      }}
    />
  )
}
```

## 组件

### LineChart 折线图

```tsx
interface LineChartProps {
  data: SeriesData[]           // 图表数据
  theme?: ThemeName            // 主题名称
  width?: string               // 宽度
  height?: string              // 高度
  smooth?: boolean             // 平滑曲线
  showSymbol?: boolean         // 显示数据点
  areaStyle?: boolean          // 区域填充
  stack?: string               // 堆叠分组
  config?: LineChartConfig     // 自定义配置
}
```

### GaugeChart 仪表盘

```tsx
interface GaugeChartProps {
  value: number                // 当前值
  min?: number                 // 最小值
  max?: number                 // 最大值
  unit?: string                // 单位
  theme?: ThemeName            // 主题名称
  width?: string               // 宽度
  height?: string              // 高度
  config?: GaugeChartConfig    // 自定义配置
}
```

## 预设配置

### 可用预设

```tsx
// 光伏发电趋势图
const trendConfig = getPreset('photovoltaicTrend')

// 功率仪表盘
const powerConfig = getPreset('powerGauge')

// 效率仪表盘
const efficiencyConfig = getPreset('efficiencyGauge')
```

### 自定义预设

在 `presets.ts` 中添加新的预设配置：

```tsx
export const CHART_PRESETS = {
  // 添加新预设
  myCustomChart: {
    theme: "dark" as const,
    width: "100%",
    height: "250px",
    smooth: true,
    config: {
      grid: { left: 30, right: 30 }
    }
  } as Partial<LineChartProps>
}
```

## 主题系统

### 内置主题

- `default` - 默认主题
- `dark` - 深色主题  
- `photovoltaic` - 光伏主题

### 使用主题

```tsx
// 通过 theme 属性
<LineChart theme="dark" data={data} />

// 通过预设配置
const config = getPreset('photovoltaicTrend') // 已包含主题
<LineChart {...config} data={data} />
```

### 自定义主题

```tsx
import { registerTheme } from '@shared/charts'

registerTheme('myTheme', {
  primaryColor: '#ff6b6b',
  secondaryColor: '#4ecdc4',
  backgroundColor: '#2c3e50',
  textColor: '#ecf0f1',
  gridColor: '#34495e',
  axisColor: '#7f8c8d',
  tooltipBg: '#34495e'
})
```

## 配置工厂

### 基础用法

```tsx
import { chartConfigFactory } from '@shared/charts'

const config = chartConfigFactory.createLineChart({
  smooth: true,
  theme: 'dark'
}, data)
```

### 支持的工厂方法

- `createLineChart(config, data)` - 创建折线图配置
- `createBarChart(config, data)` - 创建柱状图配置
- `createPieChart(config, data)` - 创建饼图配置
- `createGaugeChart(config, value)` - 创建仪表盘配置

## 数据格式

### SeriesData 格式

```tsx
interface SeriesData {
  name: string                 // 系列名称
  data: ChartDataPoint[]       // 数据点数组
  type?: string                // 图表类型
  [key: string]: any           // 其他 ECharts 配置
}

interface ChartDataPoint {
  name: string                 // 数据点名称
  value: number | string       // 数据值
  [key: string]: any           // 其他属性
}
```

### 示例数据

```tsx
const chartData: SeriesData[] = [
  {
    name: '发电功率',
    data: [
      { name: '00:00', value: 0 },
      { name: '06:00', value: 100 },
      { name: '12:00', value: 800 },
      { name: '18:00', value: 200 },
      { name: '24:00', value: 0 }
    ]
  },
  {
    name: '转换效率', 
    data: [
      { name: '00:00', value: 0 },
      { name: '06:00', value: 70 },
      { name: '12:00', value: 95 },
      { name: '18:00', value: 75 },
      { name: '24:00', value: 0 }
    ]
  }
]
```

## 高级用法

### 响应式图表

```tsx
import { useECharts } from '@shared/charts'

function ResponsiveChart() {
  const chartRef = useRef<HTMLDivElement>(null)
  const chart = useECharts(chartRef, {
    responsive: true // 启用响应式
  })
  
  return <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
}
```

### 自定义配置合并

```tsx
import { getPreset } from '@shared/charts'

function CustomChart() {
  const baseConfig = getPreset('photovoltaicTrend')
  
  const customConfig = {
    ...baseConfig,
    height: '400px', // 覆盖高度
    config: {
      ...baseConfig.config,
      grid: { left: 60, right: 60 } // 覆盖网格配置
    }
  }
  
  return <LineChart {...customConfig} data={data} />
}
```

## 最佳实践

### 1. 优先使用预设配置

```tsx
// ✅ 推荐：使用预设
const config = getPreset('photovoltaicTrend')
<LineChart {...config} data={data} />

// ❌ 不推荐：重复配置
<LineChart
  theme="photovoltaic"
  width="100%"
  height="200px"
  smooth={true}
  showSymbol={false}
  config={{ legend: { bottom: 0 } }}
  data={data}
/>
```

### 2. 配置集中管理

将常用配置抽取到预设中，避免在组件中重复定义。

### 3. 类型安全

充分利用 TypeScript 类型提示，避免配置错误。

### 4. 性能优化

```tsx
// 使用 useMemo 缓存配置
const chartConfig = useMemo(() => getPreset('photovoltaicTrend'), [])

// 使用 useCallback 缓存数据处理函数
const processData = useCallback((rawData) => {
  return rawData.map(/* 处理逻辑 */)
}, [])
```

## 故障排除

### 常见问题

1. **图表不显示**
   - 检查容器是否有明确的宽高
   - 确认数据格式是否正确

2. **主题不生效**
   - 确认主题名称是否正确
   - 检查是否已注册自定义主题

3. **TypeScript 错误**
   - 确保导入了正确的类型定义
   - 检查数据格式是否符合接口定义

### 调试技巧

```tsx
// 开启调试模式
<LineChart 
  {...config} 
  data={data}
  onChartReady={(chart) => {
    console.log('Chart instance:', chart)
  }}
/>
```

## 更新日志

### v1.0.0
- ✨ 新增预设配置系统
- ✨ 新增配置工厂模式
- 🐛 修复属性覆盖问题
- 📚 完善文档和示例

## 贡献指南

1. 添加新的预设配置到 `presets.ts`
2. 扩展主题系统到 `themes.ts`
3. 新增图表类型到 `components/` 目录
4. 更新类型定义到 `types.ts`

## 许可证

MIT License
