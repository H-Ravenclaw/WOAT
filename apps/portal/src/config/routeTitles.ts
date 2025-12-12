/**
 * 路由标题配置
 * 用于 RouteListener 动态更新浏览器标签页标题
 */

export const routeTitles: Record<string, string> = {
  // 首页
  '/home': '首页',
  
  // 大屏页面
  '/screens/photovoltaic2d': '光伏智慧气象可视化大屏',
  '/screens/asi': '全天空成像仪智慧大屏',
  '/screens/a': '光伏智慧气象可视化大屏',
  '/screens/b': '光伏智慧气象可视化大屏',
  '/screens/c': '智慧气象可视化大屏',
  '/screens/d': '智慧气象可视化大屏',
  
  // Moonscape 示例页面
  '/moonscape/wave-scene': '波浪场景',
  '/moonscape/visualizing-functions': '可视化函数',
  '/moonscape/lighting': '光照效果',
  '/moonscape/sdf': 'SDF 演示',
  '/moonscape/raymarching': '光线步进',
  '/moonscape/cloudy-day': '多云天气',
  '/moonscape/noise': '噪声演示',
  '/moonscape/landscape': '地形景观',
  
  // 其他
  '/demo': '演示页面',
  '/login': '气象数据监测云平台',
}

// 页面标题配置
export const titleConfig = {
  prefix: '', // 标题前缀
  suffix: '', // 标题后缀（留空）
  separator: ' - ', // 分隔符
}
