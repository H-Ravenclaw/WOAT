/**
 * 高德地图配置
 */

export const AMAP_CONFIG = {
  // 高德地图 API Key
  key: '08d611ab9267262e3dabcc18897cc80d',
  
  // 安全密钥
  securityJsCode: '34dc2035e2dd6f3980f98179919224a5',
  
  // 默认城市
  city: '全国',
  
  // 默认中心点（厦门）
  center: [117.964498, 24.510099] as [number, number],
  
  // 默认缩放级别
  zoom: 12,
  
  // 地图版本
  version: '2.0',
  
  // 加载的插件
  plugins: [
    'AMap.ToolBar',
    'AMap.Scale',
    'AMap.Geocoder',
    'AMap.Geolocation',
    'AMap.PlaceSearch',
    'AMap.AutoComplete'
  ]
} as const

export type AmapConfig = typeof AMAP_CONFIG

