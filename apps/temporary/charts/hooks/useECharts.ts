import { useRef, useEffect, useCallback, useState } from 'react'
import * as echarts from 'echarts/core'

export interface UseEChartsOptions {
  theme?: string | object
  renderer?: 'canvas' | 'svg'
  devicePixelRatio?: number
  width?: number | string
  height?: number | string
  locale?: string
}

export interface UseEChartsReturn {
  chartRef: React.RefObject<HTMLDivElement>
  chartInstance: React.RefObject<echarts.EChartsType | null>
  setOption: (option: echarts.EChartsCoreOption, opts?: echarts.SetOptionOpts) => void
  resize: () => void
  dispose: () => void
  isReady: boolean
}

export function useECharts(options: UseEChartsOptions = {}): UseEChartsReturn {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.EChartsType | null>(null)
  const [isReady, setIsReady] = useState(false)

  // 初始化图表
  const initChart = useCallback(() => {
    if (!chartRef.current || chartInstance.current) return

    // 不传递 width 和 height 给 echarts.init，让它自动适应容器
    chartInstance.current = echarts.init(chartRef.current, options.theme, {
      renderer: options.renderer || 'canvas',
      devicePixelRatio: options.devicePixelRatio,
      locale: options.locale
    })

    setIsReady(true)
  }, [options.theme, options.renderer, options.devicePixelRatio, options.locale])

  // 设置图表配置
  const setOption = useCallback((option: echarts.EChartsCoreOption, opts?: echarts.SetOptionOpts) => {
    if (!chartInstance.current) return
    chartInstance.current.setOption(option, opts)
  }, [])

  // 调整图表大小
  const resize = useCallback(() => {
    if (!chartInstance.current) return
    chartInstance.current.resize()
  }, [])

  // 销毁图表
  const dispose = useCallback(() => {
    if (!chartInstance.current) return
    chartInstance.current.dispose()
    chartInstance.current = null
    setIsReady(false)
  }, [])

  // 初始化效果
  useEffect(() => {
    const timer = setTimeout(() => {
      initChart()
    }, 0)
    
    return () => {
      clearTimeout(timer)
      dispose()
    }
  }, [initChart, dispose])

  // 响应式处理
  useEffect(() => {
    const handleResize = () => resize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [resize])

  // 当容器准备好后调整大小
  useEffect(() => {
    if (isReady && chartInstance.current) {
      const timer = setTimeout(() => {
        resize()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [isReady, resize])

  return {
    chartRef,
    chartInstance,
    setOption,
    resize,
    dispose,
    isReady
  }
}
