# Portal 应用重构计划 - 提升代码复用性

## 📋 当前问题

### 1. 重复的 UI 组件
- `SurroundFrame` 在 Routine/b 和 Photovoltaic2D 中完全重复（100% 相同）
- `DataOverlay` 在两个页面中完全重复（100% 相同）
- `Header` 组件高度相似（95% 相同）

### 2. 重复的样式文件
- surroundFrame/style.module.scss (160行，完全相同)
- dataOverlay/style.module.scss (132行，完全相同)

### 3. 页面主逻辑重复
- Routine/b/ui/index.tsx (32KB)
- Photovoltaic2D/ui/index.tsx (25KB)
- **重复率：70-80%**

### 4. 配置结构重复
每个页面都有独立的 config 目录：
- chartConfig.ts
- formatConfig.ts
- realtimeGroupsConfig.ts
- dataPointsConfig.ts

---

## 🎯 重构目标

1. **代码复用率提升至 90%+**
2. **减少维护成本**（修改一处即可）
3. **统一设计规范**
4. **降低新页面开发成本**

---

## 📦 重构方案

### 阶段 1：抽象通用 UI 组件（优先级：高）

#### 1.1 创建 shared 大屏组件库

```
packages/shared/src/components/Screen/
├── SurroundFrame/
│   ├── index.tsx           # 组件逻辑
│   ├── style.module.scss   # 组件样式
│   └── types.ts            # TypeScript 类型
├── DataOverlay/
│   ├── index.tsx
│   ├── style.module.scss
│   └── types.ts
├── ScreenHeader/
│   ├── index.tsx
│   ├── style.module.scss
│   └── types.ts
└── index.ts                # 统一导出
```

**移动计划：**
- ✅ SurroundFrame（已完成样式统一，待移动）
- ✅ DataOverlay（已完成样式统一，待移动）
- 🔲 ScreenHeader（需参数化：标题、副标题、logo）

#### 1.2 主题色系统统一

```typescript
// packages/shared/src/styles/themes/screen-themes.scss
// 统一管理所有大屏主题色
$screen-themes: (
  'blue': #1890ff,
  'cyan': #13c2c2,
  'yellow': #ffce00,
  'orange': #d55413,
  'green': #52c41a,
  'purple': #722ed1
);
```

---

### 阶段 2：创建大屏页面基类/模板（优先级：高）

#### 2.1 抽象页面容器组件

```typescript
// packages/shared/src/components/Screen/ScreenLayout/index.tsx
export interface ScreenLayoutProps {
  // 页面配置
  title: string
  subtitle?: string
  
  // 数据配置
  formatConfig: IotDataFormatConfig
  chartConfig: PageChartLayout
  realtimeGroupsConfig: RealtimeGroupConfig[]
  dataPointsConfig?: DataPoint[]
  
  // 自定义内容插槽
  centerContent?: React.ReactNode
  extraContent?: React.ReactNode
  
  // 回调
  onDeviceDataReady?: (data: DeviceData) => void
}

export function ScreenLayout(props: ScreenLayoutProps) {
  // 统一的数据管理逻辑
  const { deviceData, realtimeMap, ... } = useIotDeviceManager({
    formatConfig: props.formatConfig,
    autoConnect: true
  })
  
  // 统一的图表数据逻辑
  const { chartsData } = useIotChartsData({
    deviceData,
    fields: props.chartConfig.fields,
    autoFetch: true
  })
  
  // 统一的分组计算
  const realtimeGroups = useMemo(() => 
    calculateRealtimeGroups(realtimeMap, props.realtimeGroupsConfig),
    [realtimeMap, props.realtimeGroupsConfig]
  )
  
  return (
    <div className={styles.screenLayout}>
      <ScreenHeader title={props.title} subtitle={props.subtitle} />
      
      <div className={styles.content}>
        <div className={styles.left}>
          {/* 左侧图表区 */}
          {props.chartConfig.left.map(config => (
            <IotChart key={config.field} {...config} />
          ))}
        </div>
        
        <div className={styles.center}>
          {/* 中间内容区（可自定义） */}
          {props.centerContent}
          {props.dataPointsConfig && (
            <DataOverlay 
              realtimeMap={realtimeMap}
              dataPoints={props.dataPointsConfig}
            />
          )}
        </div>
        
        <div className={styles.right}>
          {/* 右侧图表区 */}
          {props.chartConfig.right.map(config => (
            <IotChart key={config.field} {...config} />
          ))}
        </div>
      </div>
      
      <div className={styles.bottom}>
        {/* 底部数据框 */}
        {realtimeGroups.map((group, index) => (
          <SurroundFrame
            key={index}
            data={group.data}
            theme={THEMES[index % THEMES.length]}
          >
            {props.extraContent}
          </SurroundFrame>
        ))}
      </div>
    </div>
  )
}
```

#### 2.2 页面使用方式（简化至 50 行以内）

```typescript
// apps/portal/src/pages/screens/Routine/b/index.tsx
import { ScreenLayout } from '@woat/shared'
import { 
  routineBFormatConfig,
  routineBChartConfig,
  realtimeGroupsConfig,
  centerImageDataPoints
} from './config'

export default function RoutineBScreen() {
  return (
    <ScreenLayout
      title="光伏智慧气象可视化大屏"
      formatConfig={routineBFormatConfig}
      chartConfig={routineBChartConfig}
      realtimeGroupsConfig={realtimeGroupsConfig}
      dataPointsConfig={centerImageDataPoints}
      centerContent={
        <img src="/images/center-device.png" alt="设备" />
      }
      extraContent={
        <WeatherDisplay city="北京" />
      }
    />
  )
}
```

**对比：**
- 原代码：~500 行
- 新代码：~30 行
- **减少：94%**

---

### 阶段 3：配置系统标准化（优先级：中）

#### 3.1 创建配置类型和工厂

```typescript
// packages/shared/src/types/screen-config.ts
export interface ScreenConfig {
  // 页面信息
  meta: {
    title: string
    path: string
    icon?: string
  }
  
  // 数据配置
  format: IotDataFormatConfig
  charts: PageChartLayout
  realtimeGroups: RealtimeGroupConfig[]
  dataPoints?: DataPoint[]
  
  // 主题配置
  themes: ThemeConfig[]
}

// 配置工厂
export class ScreenConfigFactory {
  static create(base: Partial<ScreenConfig>): ScreenConfig {
    return {
      meta: { title: '大屏页面', path: '/', ...base.meta },
      format: { defaultDecimalPlaces: 1, ...base.format },
      charts: { left: [], right: [], ...base.charts },
      realtimeGroups: base.realtimeGroups || [],
      dataPoints: base.dataPoints,
      themes: base.themes || DEFAULT_THEMES
    }
  }
}
```

#### 3.2 统一配置入口

```typescript
// apps/portal/src/pages/screens/config/index.ts
export const screenConfigs = {
  routineB: ScreenConfigFactory.create({
    meta: { title: '光伏智慧气象可视化大屏', path: '/screens/b' },
    format: routineBFormatConfig,
    charts: routineBChartConfig,
    realtimeGroups: realtimeGroupsConfig,
    dataPoints: centerImageDataPoints
  }),
  
  photovoltaic2D: ScreenConfigFactory.create({
    meta: { title: '光伏2D监控', path: '/screens/photovoltaic2d' },
    format: photovoltaic2DFormatConfig,
    charts: photovoltaic2DChartConfig,
    realtimeGroups: photovoltaic2DGroupsConfig
  })
}
```

---

### 阶段 4：样式系统统一（优先级：中）

#### 4.1 抽象通用样式变量

```scss
// packages/shared/src/styles/screens/_variables.scss
// 大屏通用样式变量
$screen-bg: #0a0e27;
$screen-header-height: 80px;
$screen-footer-height: 300px;
$screen-gap: 20px;

$screen-card-bg: #22292f;
$screen-card-border-radius: 10px;

// 主题色映射
@function get-screen-theme($name) {
  $themes: (
    'blue': #1890ff,
    'cyan': #13c2c2,
    'yellow': #ffce00,
    'orange': #d55413,
    'green': #52c41a,
    'purple': #722ed1
  );
  @return map-get($themes, $name);
}
```

#### 4.2 统一动画效果

```scss
// packages/shared/src/styles/screens/_animations.scss
@keyframes screen-rotate {
  100% { transform: rotate(360deg); }
}

@keyframes screen-glow {
  0% {
    box-shadow: 0 0 20px rgba(var(--theme-color-rgb), 1.0);
  }
  100% {
    box-shadow: 0 0 10px rgba(var(--theme-color-rgb), 0.2);
  }
}

@keyframes screen-pulse {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.8;
  }
  100% {
    transform: translate(-50%, -50%) scale(20);
    opacity: 0;
  }
}
```

---

## 📈 预期效果

### 代码量对比

| 项目 | 重构前 | 重构后 | 减少 |
|------|--------|--------|------|
| 页面主文件 | 500行 | 30行 | 94% |
| UI 组件 | 600行×2 | 600行×1 | 50% |
| 样式文件 | 300行×2 | 300行×1 | 50% |
| 配置文件 | 400行×2 | 450行×1 | 44% |
| **总计** | **3200行** | **1410行** | **56%** |

### 维护成本

- **新增页面**：从 1 周 → 1 天
- **修改样式**：从修改 N 处 → 修改 1 处
- **bug 修复**：从修复 N 处 → 修复 1 处

### 开发体验

```typescript
// ❌ 重构前：每个页面 500+ 行样板代码
// ✅ 重构后：每个页面 30 行配置

// 新增页面只需：
// 1. 创建配置文件（100行）
// 2. 使用 ScreenLayout 组件（30行）
// 3. 完成！
```

---

## 🛠 实施步骤

### Week 1: 组件抽象
- [ ] 移动 SurroundFrame 到 shared
- [ ] 移动 DataOverlay 到 shared  
- [ ] 参数化 ScreenHeader
- [ ] 创建统一导出

### Week 2: 页面容器
- [ ] 创建 ScreenLayout 组件
- [ ] 实现数据管理逻辑
- [ ] 实现布局系统
- [ ] 编写使用文档

### Week 3: 配置系统
- [ ] 创建配置类型
- [ ] 实现配置工厂
- [ ] 迁移现有配置
- [ ] 统一配置入口

### Week 4: 样式系统
- [ ] 提取通用样式变量
- [ ] 统一动画效果
- [ ] 创建主题系统
- [ ] 编写样式指南

### Week 5: 迁移和测试
- [ ] 迁移 Routine/b 页面
- [ ] 迁移 Photovoltaic2D 页面
- [ ] 功能测试
- [ ] 性能测试

---

## ⚠️ 注意事项

1. **向后兼容**：保持旧页面可用，逐步迁移
2. **类型安全**：所有配置都要有完整的 TypeScript 类型
3. **文档完善**：每个抽象组件都要有使用文档和示例
4. **渐进增强**：先抽象最通用的部分，特殊功能保留扩展点
5. **性能优化**：使用 React.memo、useMemo 避免不必要的重渲染

---

## 🎯 成功标准

- ✅ 新增页面开发时间 < 1 天
- ✅ 页面代码量 < 50 行
- ✅ 组件复用率 > 90%
- ✅ 样式一致性 100%
- ✅ TypeScript 类型覆盖率 100%
- ✅ 单元测试覆盖率 > 80%
