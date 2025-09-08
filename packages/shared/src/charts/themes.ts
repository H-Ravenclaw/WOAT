import { ChartTheme } from './types'

// 默认主题（基于现有的设计令牌）
export const defaultTheme: ChartTheme = {
  primaryColor: '#1890ff',
  secondaryColor: '#722ed1',
  backgroundColor: 'transparent',
  textColor: '#262626',
  gridColor: '#f0f0f0',
  axisColor: '#d9d9d9',
  tooltipBg: '#fff'
}

// 暗色主题（基于现有 IoT 屏幕的样式）
export const darkTheme: ChartTheme = {
  secondaryColor: '#3287ff',
  primaryColor: '#58D9F9',
  backgroundColor: 'transparent',
  textColor: '#9ecbff',
  gridColor: '#2a4f7a',
  axisColor: '#3a6fb1',
  tooltipBg: 'rgba(0, 0, 0, 0.8)'
}

// 光伏主题（基于新的蓝色设计令牌）
export const photovoltaicTheme: ChartTheme = {
  secondaryColor: 'rgb(24, 209, 255)',
  primaryColor: '#58D9F9',
  backgroundColor: 'transparent',
  textColor: '#ffffff',
  gridColor: 'rgba(255, 255, 255, 0.1)',
  axisColor: 'rgba(255, 255, 255, 0.3)',
  tooltipBg: 'rgba(0, 0, 0, 0.8)'
}

// 主题映射
export const themes = {
  default: defaultTheme,
  dark: darkTheme,
  photovoltaic: photovoltaicTheme
} as const

export type ThemeName = keyof typeof themes

// 获取主题
export function getTheme(name: ThemeName = 'default'): ChartTheme {
  return themes[name] || defaultTheme
}
