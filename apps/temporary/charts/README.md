# @shared/charts

统一的 ECharts 图表系统（TypeScript），面向多应用（Admin/Portal）。目标：最大化复用、最小化重复、配置驱动、开箱即用。

## 核心理念
- 数据与渲染分离：页面获取与整形数据，组件只负责渲染。
- 单一出口：所有 ECharts Option 由 `configFactory` 统一生成。
- 配置优先：差异化通过 `displayOptions` 开关与透传项完成。
- 主题统一：颜色与风格来自 `themes.ts`，减少散落样式。

## 目录结构
```
packages/shared/src/charts/
├─ components/
│  ├─ BaseChart.tsx           # ECharts 容器、生命周期、resize
│  ├─ IotChart.tsx            # 业务图表入口（SeriesData → 工厂）
│  └─ categories/             # 基础图表分类组件
├─ configFactory.ts           # ECharts 配置工厂（唯一出口）
├─ themes.ts                  # 主题（default/dark/photovoltaic）
├─ types.ts                   # 类型与接口
├─ presets.ts                 # 预设（按需）
└─ index.ts                   # 统一导出
```

## 数据模型
```ts
// 点
export interface SeriesPoint {
  name: string
  value: number
}

// 系列
export interface SeriesData {
  name: string
  data: SeriesPoint[]
}

// 支持的图表类型
// 'line' | 'area' | 'bar' | 'pie' | 'rose' | 'graph' | 'mixed'
```

## 页面用法（IotChart）
```tsx
import { IotChart } from '@shared/charts'

<IotChart
  field="bs001"
  chartType="line"
  data={[{ name: '温度', data: [{ name: '10:00', value: 23.5 }] }]}
  config={{ title: '当日温度趋势', legendSymbolFilled: true }}
  width="100%"
  height={240}
  theme="photovoltaic"
/>
```

- 页面负责：请求/整形/聚合数据
- 组件负责：将 `SeriesData` 交给 `configFactory` 生成 Option 并渲染

## 配置开关（displayOptions）
以下能力均在 `configFactory.ts` 实现，默认不改变常规行为，按需开启：

- legendSymbolFilled: boolean（line/area）
  - 控制图例小圆是否实心（标准“线+圆”）
  - `true` → 实心；不传/false → 空心

- legendPerField: boolean（bar）
  - 单系列+多类目 → 渲染为多系列+多类目（每系列仅自身类目有值），达到“每字段一个图例项”，同时保留完整类目轴
  - 工厂自动处理对齐与间距：`stack: '__legend_per_field__'`、`barGap: '-100%'`、`boundaryGap` 与 `axisTick.alignWithLabel`

- multiSeries: boolean（bar）
  - 单系列+多点 → 多系列+单类目（如“当前”），适合当前值对比
  - 可配 `categoryLabel` 指定单类目名称

- 其他常用项
  - `orientation: 'horizontal' | 'vertical'`（bar）
  - `realtimeSort: boolean`（bar）
  - `barWidth`, `barGap`
  - `legend`, `tooltip`, `grid`, `xAxis/yAxis` 等 ECharts 透传

## 示例
- 折线图（空心/实心）
```ts
// 空心（默认）
{ chartType: 'area', displayOptions: { title: '当日湿度趋势' } }

// 实心
{ chartType: 'line', displayOptions: { title: '当日温度趋势', legendSymbolFilled: true } }
```

- 条形图（多图例 + 完整类目轴）
```ts
{ chartType: 'bar', displayOptions: { legendPerField: true, orientation: 'horizontal', showValueLabel: true } }
```

- 条形图（当前值对比）
```ts
{ chartType: 'bar', displayOptions: { multiSeries: true, categoryLabel: '最新' } }
```

- 混合图（上下双折线）
```ts
{ chartType: 'mixed', compareFields: { upper: 'bs006', lower: 'bs007' } }
// 可用 displayOptions.series[0/1] 分别控制 symbol: 'circle' | 'emptyCircle'
```

## 主题（themes.ts）
- 提供 `default / dark / photovoltaic` 三套主题
- 折线/面积取 `primaryColor/secondaryColor`，图例小圆随系列色
- 通过 `theme="photovoltaic"` 指定；或传入自定义 `ChartTheme`

## 最佳实践
- 玫瑰/饼：自定义 `label/labelLine` 时请显式设置 `show`，避免主题默认干扰
- 条形图：需要“每字段一个图例”但保留完整类目轴时使用 `legendPerField`
- 少在组件层做深合并，统一由工厂集中处理，职责更清晰
- 页面聚合请求，IotChart 不请求数据，避免重复与耦合

## 常见问题（Troubleshooting）
- 图例只有一项（bar）
  - 原因：单系列结构 → ECharts 仅生成 1 个图例
  - 方案：开启 `legendPerField` 或 `multiSeries`（取决于是否保留完整类目轴）

- 条形图柱与类目不对齐
  - 确认 `legendPerField` 模式下工厂是否启用 `stack: '__legend_per_field__'` 与 `barGap: '-100%'`（已内置）

- 线图图例样式
  - 使用 `legendSymbolFilled` 控制实心/空心，保持标准“线+圆”视觉

## 扩展与维护
- 新图表类型：在 `configFactory.ts` 增量实现，复用 `themes` 与通用轴样式
- 统一出口：通过 `@shared/charts` 导出组件与工厂能力
- 欢迎将可复用逻辑（如轴/tooltip 构建）抽为小函数，减少重复
