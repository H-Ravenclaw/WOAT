# RouteListener 组件说明

## 🎯 RouteListener 是什么？

RouteListener 是一个**路由监听器组件**，它监听 React Router 的路由变化，并自动执行一系列有用的操作。

## 🤔 为什么需要它？

在你的 `App.tsx` 中，你已经使用了它：

```tsx
<BrowserRouter>
  <RouteListener />  {/* 👈 就是这个组件 */}
  <AppRouter />
</BrowserRouter>
```

### 没有 RouteListener 时的问题

1. **页面切换不滚动**
   ```
   用户从 /home 跳转到 /about
   → 页面停留在之前的滚动位置
   → 用户看到的是页面中间或底部
   → 体验很差 😫
   ```

2. **无法统计访问量**
   ```
   不知道哪些页面访问量高
   无法进行数据分析和优化
   ```

3. **页面标题不更新**
   ```
   所有页面标题都显示 "系统名称"
   → SEO 不友好
   → 浏览器标签页无法区分
   ```

4. **无法追踪用户行为**
   ```
   不知道用户的浏览路径
   难以分析用户习惯
   ```

### 有了 RouteListener 后

✅ **自动滚动到顶部** - 每次切换页面都从顶部开始  
✅ **页面浏览统计** - 自动记录 PV  
✅ **动态更新标题** - 根据路由自动更新浏览器标题  
✅ **行为追踪** - 记录用户访问路径  
✅ **开发调试** - 显示路由变化日志  

## 📊 它做了什么？

### 1. 自动滚动到顶部

```
用户从 /home 跳转到 /about
↓
RouteListener 检测到路由变化
↓
自动执行 window.scrollTo({ top: 0, behavior: 'smooth' })
↓
页面平滑滚动到顶部
```

### 2. 页面浏览统计

```typescript
每次路由变化时：
1. pageViewCount++ (记录访问次数)
2. 记录访问时间戳
3. 记录访问路径
4. 可以发送到 Google Analytics、百度统计等
```

### 3. 动态更新标题

```typescript
路由: /dashboard
↓
RouteListener 查找标题映射
↓
document.title = "系统名称 - 仪表盘"
```

### 4. 用户行为追踪

```typescript
localStorage 中存储：
[
  { type: 'page_view', pathname: '/home', timestamp: 1234567890 },
  { type: 'page_view', pathname: '/dashboard', timestamp: 1234567891 },
  { type: 'page_view', pathname: '/settings', timestamp: 1234567892 },
  ...
]
```

## 🔍 代码示例

### 当前使用（Portal）

```tsx
// apps/portal/src/App.tsx
<BrowserRouter>
  <RouteListener />  {/* 默认配置，已经很好用 */}
  <AppRouter />
</BrowserRouter>
```

这个默认配置会：
- ✅ 自动滚动到顶部
- ✅ 启用页面浏览统计
- ✅ 记录用户导航历史

### 高级配置示例

```tsx
<RouteListener
  // 启用开发日志
  debug={import.meta.env.DEV}
  
  // 配置页面标题
  titlePrefix="气象数据监测云平台"
  routeTitles={{
    '/': '首页',
    '/dashboard': '数据大屏',
    '/screens/photovoltaic2d': '光伏监控',
    '/moonscape/wave-scene': '波浪场景'
  }}
  
  // 路由变化时的回调
  onChange={(pathname, search) => {
    console.log('用户访问:', pathname)
    
    // 发送到分析系统
    if (window.gtag) {
      window.gtag('config', 'GA_ID', {
        page_path: pathname + search
      })
    }
  }}
/>
```

## 📈 实际效果

### 控制台输出（debug 模式）

```
🔄 Route Changed: {
  pathname: '/dashboard',
  search: '',
  hash: '',
  fullPath: '/dashboard',
  timestamp: '2024-10-14T12:00:00.000Z'
}

📊 Page View: {
  count: 5,
  path: '/dashboard',
  timestamp: '2024-10-14T12:00:00.000Z'
}
```

### 查看用户导航历史

在浏览器控制台执行：

```javascript
import { getUserNavigationHistory } from '@shared'

// 查看用户访问路径
const history = getUserNavigationHistory()
console.table(history)
```

输出：
```
┌─────────┬─────────────┬────────────────────────┬──────────────┐
│ (index) │ type        │ pathname               │ timestamp    │
├─────────┼─────────────┼────────────────────────┼──────────────┤
│ 0       │ 'page_view' │ '/'                   │ 1697280000000 │
│ 1       │ 'page_view' │ '/dashboard'          │ 1697280005000 │
│ 2       │ 'page_view' │ '/screens/photovoltaic2d' │ 1697280010000 │
└─────────┴─────────────┴────────────────────────┴──────────────┘
```

## 💡 使用建议

### 1. 开发环境启用调试

```tsx
<RouteListener debug={import.meta.env.DEV} />
```

这样你可以在开发时看到每次路由变化的详细信息。

### 2. 生产环境集成分析工具

```tsx
<RouteListener
  onChange={(pathname) => {
    // 只在生产环境上报
    if (import.meta.env.PROD) {
      // Google Analytics
      window.gtag?.('config', 'GA_ID', { page_path: pathname })
      
      // 自定义统计
      fetch('/api/analytics', {
        method: 'POST',
        body: JSON.stringify({
          page: pathname,
          timestamp: Date.now()
        })
      })
    }
  }}
/>
```

### 3. 配置有意义的页面标题

```tsx
<RouteListener
  titlePrefix="气象数据监测云平台"
  routeTitles={{
    '/': '首页 - 实时数据展示',
    '/screens/photovoltaic2d': '光伏监控 - 2D可视化',
    '/moonscape/wave-scene': '波浪场景 - 3D演示'
  }}
/>
```

好处：
- 🔍 SEO 友好
- 📑 浏览器标签页易于识别
- 👥 用户体验更好

## 🎯 总结

RouteListener 是一个**小而美的工具组件**：

| 特点 | 说明 |
|------|------|
| 💪 功能强大 | 6 大核心功能 |
| 🎯 开箱即用 | 默认配置已满足大部分需求 |
| ⚙️ 高度可配置 | 支持自定义各种行为 |
| 📊 数据分析 | 支持集成第三方统计工具 |
| 🐛 易于调试 | 开发模式下显示详细日志 |
| 🚀 零性能开销 | 不渲染任何内容，只监听路由 |

### 一行代码，解决多个问题

```tsx
<RouteListener />
```

就这么简单！✨

---

**文件位置**: `packages/shared/src/components/RouteListener/`  
**详细文档**: [README.md](./packages/shared/src/components/RouteListener/README.md)  
**实现时间**: 2024年10月14日

