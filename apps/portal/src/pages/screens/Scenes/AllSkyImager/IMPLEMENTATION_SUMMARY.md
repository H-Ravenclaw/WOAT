# AllSkyImager 图表数据处理实现总结

## 数据流架构

### 1. API 接口
- **接口**: `/skydata/dayList`
- **返回格式**: 
```json
{
  "data": [
    {
      "totalCloudCover": "100.0%",
      "thickCloudCover": "46%",
      "illuminance": "0.0",
      "createTime": "00:00",
      "thinCloudCover": "32.9%"
    },
    ...
  ],
  "code": 200,
  "message": "操作成功"
}
```

### 2. 字段映射
```
a1 → thinCloudCover    (薄云量)
a2 → thickCloudCover   (厚云量)
a3 → illuminance       (光照度)
a4 → totalCloudCover   (总云量)
```

### 3. 图表配置

#### 左侧列
- **左一**: `temperatureLine` (a1 - 薄云量趋势) - 折线图
- **左二**: `humilityArea` (a2 - 厚云量趋势) - 面积图
- **左三**: `rose` (a3 - 光照度分布) - 玫瑰图

#### 右侧列
- **右一**: 图像统计卡片 (实时数据)
- **右二**: `relevant` (a3 vs a4 - 光照度 vs 总云量) - 混合图表
- **右三**: `contrast` (a1 vs a2 - 薄云量 vs 厚云量) - 条形图

### 4. 数据处理流程

```
API (/skydata/dayList)
    ↓
useAllSkyImagerDayData Hook
    ├─ 字段映射: field → API字段名
    ├─ 数据转换: 百分比格式处理
    ├─ 时间排序: 按 createTime 排序
    └─ 返回格式: ProcessedChartData
    ↓
useRealtimeCompareDataInjector Hook
    ├─ Bar 图表: 从 compareData 注入多字段对比
    ├─ Mixed 图表: 从 chartsData 提取 compareFields 数据
    └─ 返回: effectiveDataMap
    ↓
IotChart 组件
    ├─ 单字段图表: 使用 statistics 数据
    ├─ Mixed 图表: 使用 compareData 中的两个字段
    └─ 渲染图表
```

### 5. 关键实现细节

#### useAllSkyImagerDayData Hook
- 一次性获取当天所有数据
- 为每个字段提取对应的 API 字段数据
- 处理百分比格式: "100.0%" → 100.0
- 处理 null 值: 跳过 null 数据点
- 按时间排序: 确保数据按时间顺序展示

#### useRealtimeCompareDataInjector Hook
- 为 mixed 图表从 chartsData 中提取 compareFields 数据
- 为 bar 图表从 realtimeMap 中注入当前值
- 保持数据格式一致性

#### IotChart 组件
- Mixed 图表: 上下两个折线图，各自使用不同的坐标系
- Bar 图表: 横向条形图，显示多字段对比
- Rose 图表: 玫瑰图，聚合历史数据

### 6. 数据格式兼容性

所有图表数据都使用统一的 `ProcessedChartData` 格式:
```typescript
interface ProcessedChartData {
  field: string
  name: string
  unit?: string
  currentValue: number
  statistics: SeriesData[]
  compareData?: {
    [field: string]: {
      name: string
      unit?: string
      currentValue: number
      statistics: SeriesData[]
    }
  }
}
```

### 7. 测试检查清单

- [ ] `/skydata/dayList` API 正常返回数据
- [ ] Hook 正确处理百分比格式数据
- [ ] 左侧三个图表正常显示当日数据
- [ ] 右侧 mixed 图表显示两个字段的对比
- [ ] 右侧 bar 图表显示多字段对比
- [ ] 实时数据正确注入到图表中
- [ ] 历史记录功能正常工作
