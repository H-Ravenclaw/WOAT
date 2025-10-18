# ScreenLayout 大屏页面容器组件

## 📦 概述

`ScreenLayout` 是一个高度封装的大屏页面容器组件，旨在**最大化代码复用**，将大屏页面开发从 500+ 行代码简化至 30 行配置。

## ✨ 核心特性

- ✅ **数据管理集成**：自动管理设备数据、图表数据、实时数据
- ✅ **布局系统**：左中右三栏布局 + 底部数据卡片
- ✅ **配置驱动**：通过配置对象定义页面内容
- ✅ **高度可定制**：支持自定义内容插槽
- ✅ **类型安全**：完整的 TypeScript 类型支持
- ✅ **响应式设计**：自动适配不同屏幕尺寸

## 🚀 快速开始

### 1. 基础使用

```tsx
import { ScreenLayout } from '@woat/shared'
import { 
  formatConfig, 
  chartConfig, 
  realtimeGroupsConfig 
} from './config'

export default function MyScreen() {
  return (
    <ScreenLayout
      title="光伏智慧气象可视化大屏"
      formatConfig={formatConfig}
      chartConfig={chartConfig}
      realtimeGroupsConfig={realtimeGroupsConfig}
    />
  )
}
```

### 2. 完整示例

```tsx
import { ScreenLayout } from '@woat/shared'
import type { ExtraContentRenderer } from '@woat/shared'
import { 
  formatConfig, 
  chartConfig, 
  realtimeGroupsConfig,
  dataPointsConfig 
} from './config'
import WeatherDisplay from './components/WeatherDisplay'
import DeviceStatus from './components/DeviceStatus'

export default function MyScreen() {
  // 自定义底部卡片额外内容
  const renderExtra: ExtraContentRenderer = (groupTitle, groupIndex) => {
    switch (groupTitle) {
      case '发电数据':
        return <DeviceStatus />
      case '天气信息':
        return <WeatherDisplay />
      default:
        return <div>设备状态</div>
    }
  }

  return (
    <ScreenLayout
      title="光伏智慧气象可视化大屏"
      subtitle="实时监控系统"
      formatConfig={formatConfig}
      chartConfig={chartConfig}
      realtimeGroupsConfig={realtimeGroupsConfig}
      dataPointsConfig={dataPointsConfig}
      centerContent={
        <img src="/ui/center-bg.png" alt="设备" />
      }
      renderExtraContent={renderExtra}
      showHistoryButton={true}
      onDeviceDataReady={(data) => {
        console.log('设备数据就绪:', data)
      }}
    />
  )
}
```

## 📋 属性详解

### 页面信息

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `title` | `string` | - | 页面标题 |
| `subtitle` | `string` | - | 页面副标题 |

### 数据配置（必需）

| 属性 | 类型 | 说明 |
|------|------|------|
| `formatConfig` | `IotDataFormatConfig` | 数据格式化配置 |
| `chartConfig` | `PageChartLayout` | 图表布局配置 |
| `realtimeGroupsConfig` | `RealtimeGroupConfig[]` | 实时数据分组配置 |
| `dataPointsConfig` | `DataPoint[]` | 数据点配置（可选） |

### 自定义内容

| 属性 | 类型 | 说明 |
|------|------|------|
| `headerContent` | `ReactNode` | 自定义头部内容 |
| `centerContent` | `ReactNode` | 中间区域内容（背景图/3D场景） |
| `renderExtraContent` | `ExtraContentRenderer` | 底部卡片额外内容渲染函数 |

### 样式配置

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `className` | `string` | - | 自定义样式类名 |
| `showHeader` | `boolean` | `true` | 是否显示头部 |
| `showHistoryButton` | `boolean` | `true` | 是否显示历史记录按钮 |

### 回调函数

| 属性 | 类型 | 说明 |
|------|------|------|
| `onDeviceDataReady` | `(data: any) => void` | 设备数据就绪回调 |
| `onError` | `(error: Error) => void` | 错误回调 |

## 📝 配置对象详解

### 1. formatConfig - 数据格式化配置

```typescript
import type { IotDataFormatConfig } from '@woat/shared'

export const formatConfig: IotDataFormatConfig = {
  defaultDecimalPlaces: 1,
  fieldSpecificConfig: {
    'hj001': 2,  // 电流保留2位小数
    'hj002': 2,  // 电压保留2位小数
    'hj003': 0,  // 功率显示整数
  }
}
```

### 2. chartConfig - 图表配置

```typescript
import type { PageChartLayout } from '@woat/shared'

export const chartConfig: PageChartLayout = {
  left: [
    {
      field: 'hj001',
      title: '当日温度趋势',
      chartType: 'line',
      preset: 'temperatureHumidity'
    },
    {
      field: 'hj002',
      title: '湿度变化',
      chartType: 'area'
    }
  ],
  right: [
    {
      field: 'hj003',
      title: '辐射日累计',
      chartType: 'rose'
    },
    {
      field: 'hj004',
      title: '环境参数对比',
      chartType: 'mixed',
      compareFields: {
        upper: 'hj004',
        lower: 'hj005'
      }
    }
  ]
}
```

### 3. realtimeGroupsConfig - 实时数据分组

```typescript
import type { RealtimeGroupConfig } from '@woat/shared'

export const realtimeGroupsConfig: RealtimeGroupConfig[] = [
  {
    title: '发电数据',
    fields: ['hj001', 'hj002', 'hj003', 'hj004']
  },
  {
    title: '风速风向',
    fields: ['hj005', 'hj014']
  },
  {
    title: 'GPS信息',
    fields: ['hj016', 'hj017']
  },
  {
    title: '天气信息',
    fields: ['hj018', 'hj015']
  }
]
```

### 4. dataPointsConfig - 数据点配置

```typescript
import type { DataPoint } from '@woat/shared'

export const dataPointsConfig: DataPoint[] = [
  {
    id: 'point-1',
    field: 'hj007',
    x: 24.3,  // 百分比位置
    y: 20,
    label: '水平散辐射',
    theme: 'blue'
  },
  {
    id: 'point-2',
    field: 'hj006',
    x: 50.5,
    y: 20,
    label: '倾斜总辐射',
    theme: 'cyan'
  }
]
```

## 🎨 布局结构

```
┌────────────────────────────────────────┐
│              Header (可选)              │
├──────────┬──────────────┬──────────────┤
│          │              │              │
│   Left   │    Center    │    Right     │
│  Charts  │   Content    │   Charts     │
│          │              │              │
├──────────┴──────────────┴──────────────┤
│                                         │
│        Bottom Data Cards                │
│    (SurroundFrame × N, 带主题色)        │
│                                         │
└────────────────────────────────────────┘
```

## 💡 使用技巧

### 1. 最小化页面代码

**重构前（500+ 行）：**
```tsx
export default function MyScreen() {
  const [state, setState] = useState(...)
  const { deviceData, ... } = useIotDeviceManager(...)
  const { chartsData, ... } = useIotChartsData(...)
  const { effectiveDataMap } = useRealtimeCompareDataInjector(...)
  const realtimeGroups = useMemo(() => { ... }, [])
  
  // 500+ 行样板代码
  
  return ( ... )
}
```

**重构后（30 行）：**
```tsx
import { ScreenLayout } from '@woat/shared'
import * as config from './config'

export default function MyScreen() {
  return (
    <ScreenLayout
      title="My Screen"
      {...config}
    />
  )
}
```

### 2. 配置统一管理

```
pages/screens/MyScreen/
├── index.tsx              # 只有30行
├── config/
│   ├── index.ts           # 统一导出
│   ├── formatConfig.ts
│   ├── chartConfig.ts
│   ├── realtimeGroupsConfig.ts
│   └── dataPointsConfig.ts
└── components/            # 自定义组件
    ├── WeatherDisplay.tsx
    └── DeviceStatus.tsx
```

### 3. 自定义扩展

```tsx
<ScreenLayout
  {...baseConfig}
  // 完全自定义头部
  headerContent={<MyCustomHeader />}
  
  // 中间可以是图片、Canvas、Three.js 等
  centerContent={
    <Canvas>
      <ThreeScene />
    </Canvas>
  }
  
  // 底部卡片自定义内容
  renderExtraContent={(title, index) => {
    if (title === '天气') return <Weather />
    if (title === '发电') return <Power />
    return null
  }}
/>
```

## 🔧 高级功能

### 1. 获取数据引用

```tsx
const MyScreen = () => {
  const handleDataReady = (deviceData) => {
    // 可以在这里处理设备数据
    console.log('Device UID:', deviceData.uid)
    // 进行其他初始化操作
  }

  return (
    <ScreenLayout
      {...config}
      onDeviceDataReady={handleDataReady}
    />
  )
}
```

### 2. 错误处理

```tsx
const MyScreen = () => {
  const handleError = (error) => {
    // 自定义错误处理
    message.error(error.message)
    // 上报错误监控
    errorMonitor.report(error)
  }

  return (
    <ScreenLayout
      {...config}
      onError={handleError}
    />
  )
}
```

### 3. 自定义样式

```tsx
// 使用自定义样式类
<ScreenLayout
  {...config}
  className="my-custom-screen"
/>

// 在你的样式文件中
.my-custom-screen {
  background: linear-gradient(...);
  
  :global {
    .chartBlock {
      // 覆盖默认图表样式
    }
  }
}
```

## 📊 性能优化

组件内部已经做了以下优化：

1. ✅ `useMemo` 缓存计算结果
2. ✅ `useCallback` 优化回调函数
3. ✅ 条件渲染避免不必要的组件
4. ✅ 按需加载图表数据
5. ✅ WebSocket 自动重连

## 🎯 最佳实践

1. **配置分离**：将所有配置放在 `config/` 目录
2. **类型安全**：使用 TypeScript 定义所有配置
3. **组件复用**：自定义内容提取为独立组件
4. **按需引入**：只导入需要的功能
5. **错误边界**：添加错误处理回调

## 📦 相关组件

- [`SurroundFrame`](../SurroundFrame/README.md) - 数据框架组件
- [`DataOverlay`](../DataOverlay/README.md) - 数据点覆盖层
- [`IotChart`](../../../charts/README.md) - IoT 图表组件

## 🔗 相关文档

- [大屏页面开发指南](../../../../docs/screen-development.md)
- [配置化系统说明](../../../../docs/configuration-system.md)
- [主题色系统](../../../../docs/theme-system.md)

---

**开发效率提升：从 1 周 → 1 天** 🚀
