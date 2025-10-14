/**
 * 实时数据图表组件
 * 模拟实时数据流和波形效果
 */

import React, { useEffect, useRef, useState } from 'react'
import './RealtimeChart.scss'

interface DataPoint {
  time: number
  value: number
}

interface RealtimeChartProps {
  title?: string
  color?: string
  height?: number
}

const RealtimeChart: React.FC<RealtimeChartProps> = ({
  title = '实时数据',
  color = '#00d4ff',
  height = 200
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dataPoints, setDataPoints] = useState<DataPoint[]>([])
  const animationRef = useRef<number>()

  useEffect(() => {
    // 初始化数据点
    const initialData: DataPoint[] = []
    const now = Date.now()
    for (let i = 0; i < 50; i++) {
      initialData.push({
        time: now - (50 - i) * 100,
        value: 50 + Math.sin(i * 0.1) * 20 + Math.random() * 10
      })
    }
    setDataPoints(initialData)

    // 启动数据更新
    const interval = setInterval(() => {
      setDataPoints(prev => {
        const newPoint: DataPoint = {
          time: Date.now(),
          value: 50 + Math.sin(Date.now() * 0.001) * 20 + Math.random() * 10
        }
        const updated = [...prev, newPoint]
        return updated.slice(-50) // 保持最多50个点
      })
    }, 100)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)

      const width = rect.width
      const height = rect.height

      // 清除画布
      ctx.clearRect(0, 0, width, height)

      if (dataPoints.length < 2) return

      // 绘制网格
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
      ctx.lineWidth = 0.5
      
      // 水平网格线
      for (let i = 1; i <= 4; i++) {
        const y = (height / 5) * i
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }

      // 垂直网格线
      for (let i = 1; i <= 9; i++) {
        const x = (width / 10) * i
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }

      // 绘制数据线
      const xStep = width / (dataPoints.length - 1)
      const maxValue = Math.max(...dataPoints.map(p => p.value))
      const minValue = Math.min(...dataPoints.map(p => p.value))
      const valueRange = maxValue - minValue || 1

      // 主线条
      const gradient = ctx.createLinearGradient(0, 0, 0, height)
      gradient.addColorStop(0, color)
      gradient.addColorStop(1, color + '20')

      ctx.strokeStyle = gradient
      ctx.lineWidth = 2
      ctx.beginPath()

      dataPoints.forEach((point, index) => {
        const x = index * xStep
        const y = height - ((point.value - minValue) / valueRange) * height

        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      ctx.stroke()

      // 绘制发光效果
      ctx.shadowColor = color
      ctx.shadowBlur = 10
      ctx.stroke()

      // 绘制填充区域
      ctx.lineTo(width, height)
      ctx.lineTo(0, height)
      ctx.closePath()
      
      const fillGradient = ctx.createLinearGradient(0, 0, 0, height)
      fillGradient.addColorStop(0, color + '40')
      fillGradient.addColorStop(1, color + '10')
      ctx.fillStyle = fillGradient
      ctx.fill()

      // 绘制数据点
      const lastPoint = dataPoints[dataPoints.length - 1]
      if (lastPoint) {
        const x = (dataPoints.length - 1) * xStep
        const y = height - ((lastPoint.value - minValue) / valueRange) * height
        
        // 外圈
        ctx.beginPath()
        ctx.arc(x, y, 6, 0, 2 * Math.PI)
        ctx.fillStyle = color + '40'
        ctx.fill()
        
        // 内圈
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, 2 * Math.PI)
        ctx.fillStyle = color
        ctx.fill()
      }

      animationRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [dataPoints, color, height])

  return (
    <div className="realtime-chart" style={{ height }}>
      <div className="chart-header">
        <h4 className="chart-title">{title}</h4>
        <div className="chart-status">
          <div className="status-dot" style={{ background: color }} />
          <span>实时</span>
        </div>
      </div>
      <canvas ref={canvasRef} className="chart-canvas" />
      <div className="chart-overlay" />
    </div>
  )
}

export default RealtimeChart
