import { ChartTheme } from './types'

// 默认主题（基于现有的设计令牌）
export const defaultTheme: ChartTheme = {
  primaryColor: 'rgba(24, 144, 255, 1)',
  secondaryColor: 'rgba(114, 46, 209, 1)',
  backgroundColor: 'transparent',
  textColor: 'rgba(38, 38, 38, 1)',
  gridColor: 'rgba(240, 240, 240, 1)',
  axisColor: 'rgba(217, 217, 217, 1)',
  tooltipBg: 'rgba(255, 255, 255, 1)'
}

// 暗色主题（基于现有 IoT 屏幕的样式）
export const darkTheme: ChartTheme = {
  secondaryColor: 'rgb(60, 134, 237)',
  primaryColor: 'rgba(88, 217, 249, 1)',
  backgroundColor: 'transparent',
  textColor: 'rgba(158, 203, 255, 1)',
  gridColor: 'rgba(42, 79, 122, 1)',
  axisColor: 'rgba(58, 111, 177, 1)',
  tooltipBg: 'rgba(0, 0, 0, 0.8)'
}

// 光伏主题（基于新的蓝色设计令牌）
export const photovoltaicTheme: ChartTheme = {
  secondaryColor: 'rgba(24, 209, 255, 1)',
  primaryColor: 'rgba(88, 217, 249, 1)',
  backgroundColor: 'transparent',
  textColor: 'rgba(255, 255, 255, 1)',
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
export function getTheme(name: ThemeName = 'dark'): ChartTheme {
  return themes[name] || defaultTheme
}
