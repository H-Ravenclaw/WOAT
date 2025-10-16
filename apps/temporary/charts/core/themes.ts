import { ChartTheme } from './types'

export const themes: Record<'light' | 'dark' | 'photovoltaic', ChartTheme> = {
  light: {
    primaryColor: '#1890ff',
    secondaryColor: '#52c41a',
    backgroundColor: '#ffffff',
    textColor: '#333333',
    gridColor: '#f0f0f0',
    axisColor: '#d9d9d9',
    tooltipBg: 'rgba(0, 0, 0, 0.8)',
    colors: ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2']
  },
  dark: {
    primaryColor: '#4CAF50',
    secondaryColor: '#FF6B6B',
    backgroundColor: 'transparent',
    textColor: '#ffffff',
    gridColor: 'rgba(255,255,255,0.1)',
    axisColor: 'rgba(255,255,255,0.3)',
    tooltipBg: 'rgba(0, 0, 0, 0.8)',
    colors: ['#4CAF50', '#FF6B6B', '#2196F3', '#FF9800', '#9C27B0', '#00BCD4']
  },
  photovoltaic: {
    primaryColor: '#3287ff',
    secondaryColor: '#58D9F9',
    backgroundColor: 'transparent',
    textColor: '#9ecbff',
    gridColor: '#2a4f7a',
    axisColor: '#3a6fb1',
    tooltipBg: 'rgba(0, 0, 0, 0.8)',
    colors: ['#3287ff', '#58D9F9', '#FFCC23', '#4CAF50', '#FF6B6B', '#9C27B0']
  }
}

export const getTheme = (theme: ChartTheme | 'light' | 'dark' | 'photovoltaic' = 'dark'): ChartTheme => {
  if (typeof theme === 'string') {
    return themes[theme]
  }
  return theme
}

export type ThemeName = keyof typeof themes
