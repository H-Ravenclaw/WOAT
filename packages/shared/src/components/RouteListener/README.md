# RouteListener - 路由监听器组件

## 📋 概述

RouteListener 是一个路由监听器组件，用于监听路由变化并自动执行一系列操作，是 React Router 应用的必备工具组件。

## ✨ 核心功能

### 1. 📊 页面浏览统计（PV）
- 自动统计页面访问量
- 支持集成第三方统计工具（Google Analytics、百度统计等）
- 开发环境下可查看统计信息

### 2. 📜 自动滚动管理
- 路由切换时自动滚动到页面顶部
- 提升用户体验
- 支持平滑滚动效果

### 3. 🏷️ 动态页面标题
- 根据路由自动更新浏览器标题
- 支持自定义标题前缀/后缀
- 支持路由到标题的映射配置

### 4. 📝 访问日志记录
- 记录用户访问路径
- 存储导航历史（最近 50 条）
- 可用于用户行为分析

### 5. 🔍 用户行为追踪
- 追踪用户浏览轨迹
- 可集成自定义分析系统
- 支持发送到服务器

### 6. 🐛 开发调试
- 开发环境下的详细日志
- 查看路由变化信息
- 追踪页面访问数据

## 🎯 为什么需要 RouteListener？

### 问题场景

1. **页面切换不滚动到顶部**
   - 用户切换页面时，保持在原来的滚动位置
   - 影响用户体验

2. **无法统计页面访问量**
   - 不知道哪些页面访问量高
   - 无法进行数据分析

3. **页面标题不更新**
   - 所有页面显示同一个标题
   - SEO 不友好

4. **无法追踪用户行为**
   - 不知道用户的浏览路径
   - 难以优化用户体验

### RouteListener 解决方案

```tsx
// 只需添加一行代码
<BrowserRouter>
  <RouteListener />  {/* 自动处理所有问题 */}
  <App />
</BrowserRouter>
```

## 📖 使用方法

### 1. 基础用法

```tsx
import { BrowserRouter } from 'react-router-dom'
import { RouteListener } from '@shared'

function App() {
  return (
    <BrowserRouter>
      <RouteListener />
      <Routes>
        {/* 你的路由配置 */}
      </Routes>
    </BrowserRouter>
  )
}
```

### 2. 完整配置

```tsx
<RouteListener
  // 自动滚动到顶部
  scrollToTop
  
  // 启用页面浏览统计
  enablePV
  
  // 开发环境显示日志
  debug={import.meta.env.DEV}
  
  // 页面标题配置
  titlePrefix="系统名称"
  titleSuffix="v1.0"
  
  // 路由到标题的映射
  routeTitles={{
    '/': '首页',
    '/dashboard': '仪表盘',
    '/user/profile': '个人资料',
    '/settings': '系统设置'
  }}
  
  // 路由变化回调
  onChange={(pathname, search) => {
    console.log('路由变化:', pathname + search)
  }}
/>
```

### 3. 集成第三方统计

```tsx
// 在路由监听器中自动上报统计
<RouteListener
  enablePV
  onChange={(pathname) => {
    // Google Analytics
    if (window.gtag) {
      window.gtag('config', 'GA_MEASUREMENT_ID', {
        page_path: pathname
      })
    }
    
    // 自定义统计
    sendToAnalytics({
      type: 'pageview',
      path: pathname,
      timestamp: Date.now()
    })
  }}
/>
```

### 4. 禁用某些功能

```tsx
// 只启用标题更新，不滚动不统计
<RouteListener
  scrollToTop={false}
  enablePV={false}
  routeTitles={{
    '/': '首页',
    '/about': '关于我们'
  }}
/>
```

## 🔧 API

### RouteListenerProps

| 属性 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| `scrollToTop` | 是否自动滚动到顶部 | `boolean` | `true` |
| `enablePV` | 是否启用页面浏览统计 | `boolean` | `true` |
| `debug` | 是否启用开发日志 | `boolean` | `false` |
| `titlePrefix` | 页面标题前缀 | `string` | - |
| `titleSuffix` | 页面标题后缀 | `string` | - |
| `routeTitles` | 路由到标题的映射 | `Record<string, string>` | `{}` |
| `onChange` | 路由变化回调 | `(pathname: string, search: string) => void` | - |

### 工具函数

#### getUserNavigationHistory()

获取用户导航历史记录（最近 50 条）

```typescript
import { getUserNavigationHistory } from '@shared'

const history = getUserNavigationHistory()
console.log(history)
// [
//   { type: 'page_view', pathname: '/', search: '', timestamp: 1234567890 },
//   { type: 'page_view', pathname: '/dashboard', search: '', timestamp: 1234567891 },
//   ...
// ]
```

#### clearNavigationHistory()

清除导航历史记录

```typescript
import { clearNavigationHistory } from '@shared'

clearNavigationHistory()
```

## 🎯 使用场景

### 1. 单页应用（SPA）

```tsx
// Portal 应用
<BrowserRouter>
  <RouteListener 
    scrollToTop
    enablePV
    titlePrefix="数据可视化平台"
  />
  <App />
</BrowserRouter>
```

### 2. 管理后台

```tsx
// Admin 应用
<BrowserRouter basename="/cm">
  <RouteListener 
    scrollToTop
    enablePV
    titlePrefix="管理系统"
    routeTitles={{
      '/dashboard': '仪表盘',
      '/system/users': '用户管理',
      '/system/roles': '角色管理'
    }}
  />
  <App />
</BrowserRouter>
```

### 3. 用户行为分析

```tsx
<RouteListener
  enablePV
  onChange={(pathname) => {
    // 上报到分析系统
    analytics.track('page_view', {
      page: pathname,
      user_id: currentUser.id,
      timestamp: Date.now()
    })
  }}
/>
```

### 4. SEO 优化

```tsx
<RouteListener
  routeTitles={{
    '/': '首页 - 专业的数据分析平台',
    '/products': '产品中心 - 查看我们的产品',
    '/about': '关于我们 - 了解我们的团队'
  }}
  titleSuffix="公司名称"
/>
```

## 💡 最佳实践

### 1. 在根组件中使用

```tsx
// ✅ 推荐：放在 BrowserRouter 内部，App 外部
<BrowserRouter>
  <RouteListener />
  <App />
</BrowserRouter>

// ❌ 不推荐：放在 BrowserRouter 外部
<RouteListener />
<BrowserRouter>
  <App />
</BrowserRouter>
```

### 2. 开发环境启用调试

```tsx
<RouteListener
  debug={import.meta.env.DEV}
  enablePV={import.meta.env.PROD}
/>
```

### 3. 动态标题配置

```tsx
// 使用环境变量
const titlePrefix = import.meta.env.VITE_APP_TITLE || '系统名称'

<RouteListener
  titlePrefix={titlePrefix}
  routeTitles={routeTitleConfig}
/>
```

### 4. 集成现有统计工具

```tsx
<RouteListener
  onChange={(pathname) => {
    // 只在生产环境上报
    if (import.meta.env.PROD) {
      window.gtag?.('config', 'GA_ID', { page_path: pathname })
      window._hmt?.push(['_trackPageview', pathname])
    }
  }}
/>
```

## 🔍 调试技巧

### 1. 查看路由变化日志

```tsx
<RouteListener debug />
```

输出示例：
```
🔄 Route Changed: {
  pathname: '/dashboard',
  search: '?tab=overview',
  hash: '#section',
  fullPath: '/dashboard?tab=overview#section',
  timestamp: '2024-10-14T12:00:00.000Z'
}

📊 Page View: {
  count: 5,
  path: '/dashboard?tab=overview#section',
  timestamp: '2024-10-14T12:00:00.000Z'
}
```

### 2. 查看用户导航历史

```typescript
import { getUserNavigationHistory } from '@shared'

// 在浏览器控制台
console.table(getUserNavigationHistory())
```

### 3. 监控页面访问量

```typescript
// 在组件中使用
function Analytics() {
  const [pvCount, setPvCount] = useState(0)
  
  useEffect(() => {
    const history = getUserNavigationHistory()
    setPvCount(history.length)
  }, [location])
  
  return <div>页面浏览量: {pvCount}</div>
}
```

## ⚠️ 注意事项

1. **性能考虑**
   - RouteListener 本身不渲染任何内容
   - 使用 `useEffect` 监听路由变化，性能开销极小

2. **存储限制**
   - 导航历史只保存最近 50 条记录
   - 存储在 `localStorage` 中

3. **统计工具集成**
   - 确保在调用第三方统计前检查其是否已加载
   - 使用可选链操作符避免错误：`window.gtag?.()`

4. **标题更新**
   - 如果路由映射中没有配置，会尝试从路径推断标题
   - 建议为重要页面配置明确的标题

## 🎉 效果展示

### 使用前

```tsx
<BrowserRouter>
  <App />
</BrowserRouter>
```

**问题**：
- ❌ 切换页面时不滚动到顶部
- ❌ 页面标题始终是 HTML 中的默认标题
- ❌ 无法统计页面访问量
- ❌ 无法追踪用户行为

### 使用后

```tsx
<BrowserRouter>
  <RouteListener 
    scrollToTop
    enablePV
    titlePrefix="系统名称"
  />
  <App />
</BrowserRouter>
```

**效果**：
- ✅ 切换页面自动滚动到顶部
- ✅ 页面标题动态更新
- ✅ 自动统计页面访问量
- ✅ 记录用户浏览轨迹
- ✅ 可集成第三方分析工具

---

**创建时间**: 2024年
**适用场景**: 所有使用 React Router 的应用
**依赖**: react-router-dom

