# PageLoading - 科技感大屏加载组件

## 📋 概述

一个精美大方、具有丰富高级动画的科技感强的大屏加载组件，专为现代 Web 应用设计。

## ✨ 特性

- 🎨 **4 种精美动画**：量子、圆形、雷达、六边形
- 🎭 **4 种主题色**：蓝色、青色、紫色、绿色
- 📊 **进度显示**：支持模拟进度条
- 🌈 **丰富特效**：粒子、网格、扫描线、故障效果
- 📱 **响应式设计**：适配各种屏幕尺寸
- 🚀 **性能优化**：GPU 加速动画

## 🎬 动画类型

### 1. Quantum（量子动画）- 默认
三层旋转光环 + 量子核心 + 粒子轨道

### 2. Circle（圆形动画）
SVG 圆环进度 + 脉冲中心点

### 3. Radar（雷达动画）
雷达扫描效果 + 动态光点

### 4. Hexagon（六边形动画）
六边形阵列 + 旋转中心

## 🎨 主题色

- `blue`（蓝色）- 科技感，默认主题
- `cyan`（青色）- 清新感
- `purple`（紫色）- 神秘感
- `green`（绿色）- 生机感

## 📖 使用方法

### 基础用法

```tsx
import { PageLoading } from '@shared'

// 默认用法
<PageLoading />

// 自定义文案
<PageLoading tip="正在加载数据..." />
```

### 显示进度

```tsx
// 显示模拟进度
<PageLoading 
  tip="正在验证身份..." 
  showProgress 
/>
```

### 选择动画类型

```tsx
// 量子动画（默认）
<PageLoading variant="quantum" />

// 圆形动画
<PageLoading variant="circle" />

// 雷达动画
<PageLoading variant="radar" />

// 六边形动画
<PageLoading variant="hexagon" />
```

### 更换主题色

```tsx
// 蓝色主题（默认）
<PageLoading theme="blue" />

// 青色主题
<PageLoading theme="cyan" />

// 紫色主题
<PageLoading theme="purple" />

// 绿色主题
<PageLoading theme="green" />
```

### 非全屏模式

```tsx
// 适合在容器内使用
<div style={{ width: '100%', height: '400px' }}>
  <PageLoading fullscreen={false} />
</div>
```

### 完整配置示例

```tsx
<PageLoading
  tip="系统初始化中..."
  showProgress
  variant="quantum"
  theme="cyan"
  fullscreen
/>
```

## 🔧 API

### PageLoadingProps

| 属性 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| tip | 加载文案 | `string` | `'加载中...'` |
| showProgress | 是否显示进度条 | `boolean` | `false` |
| fullscreen | 是否全屏显示 | `boolean` | `true` |
| theme | 主题色 | `'blue' \| 'cyan' \| 'purple' \| 'green'` | `'blue'` |
| variant | 动画类型 | `'circle' \| 'radar' \| 'hexagon' \| 'quantum'` | `'quantum'` |

## 🎯 使用场景

### 1. 路由保护加载

```tsx
import { ProtectedRoute, PageLoading } from '@shared'

<ProtectedRoute
  isAuthenticated={!!user}
  isReady={initialized}
  pending={<PageLoading tip="正在验证身份..." showProgress />}
>
  <AppLayout />
</ProtectedRoute>
```

### 2. 应用启动加载

```tsx
function App() {
  const { initialized } = useAuthStore()

  if (!initialized) {
    return (
      <PageLoading 
        tip="应用初始化中..." 
        showProgress 
        variant="quantum"
        theme="blue"
      />
    )
  }

  return <Router />
}
```

### 3. 异步数据加载

```tsx
function DataPage() {
  const { data, loading } = useQuery(fetchData)

  if (loading) {
    return (
      <PageLoading 
        tip="正在加载数据..." 
        variant="circle"
        fullscreen={false}
      />
    )
  }

  return <div>{data}</div>
}
```

## 🎨 视觉效果

### 背景效果
- 动态网格线
- 浮动粒子
- 扫描线动画

### 文字效果
- 发光动画
- 故障效果（Glitch）
- 动态阴影

### 进度条效果
- 渐变填充
- 发光光点
- 脉冲动画

## 🚀 性能优化

- 使用 CSS 动画（GPU 加速）
- 合理控制粒子数量
- 响应式适配
- 按需渲染动画元素

## 🎭 动画预览

### Quantum（量子）
```
   ╱───╲
  ╱  🌟  ╲
 │ ◉ ◉ ◉ │  三层旋转光环
  ╲  💫  ╱  + 量子核心
   ╲───╱    + 粒子轨道
```

### Circle（圆形）
```
    ◯◯◯
   ◯   ◯
  ◯  ●  ◯   SVG 圆环
   ◯   ◯    + 脉冲点
    ◯◯◯
```

### Radar（雷达）
```
    ◯◯◯
   ◯ ◢ ◯
  ◯  ●  ◯   雷达扫描
   ◯   ◯    + 动态光点
    ◯◯◯
```

### Hexagon（六边形）
```
   ⬡ ⬡ ⬡
    ⬡⬢⬡      六边形阵列
   ⬡ ⬡ ⬡     + 旋转中心
```

## 📝 注意事项

1. **性能考虑**：粒子数量可根据设备性能调整
2. **主题统一**：建议在应用中使用统一的主题色
3. **文案简洁**：加载文案保持简洁明了
4. **动画选择**：根据应用风格选择合适的动画类型

## 🔗 相关组件

- [ProtectedRoute](../ProtectedRoute/README.md) - 路由保护
- [ErrorBoundary](../ErrorBoundary/README.md) - 错误边界

---

**创建时间**: 2024年
**设计风格**: 科技感 / 现代化
**适用场景**: 大屏应用 / 数据可视化

