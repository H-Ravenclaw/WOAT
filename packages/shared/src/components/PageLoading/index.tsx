/**
 * 页面加载组件 - 科技感大屏加载动画
 * 特点：
 * - 精美的科技感视觉效果
 * - 流畅的高级动画
 * - 支持自定义文案和状态
 */

import React from 'react'
import './index.scss'

export interface PageLoadingProps {
  /** 加载文案 */
  tip?: string
  /** 是否显示百分比（模拟进度） */
  showProgress?: boolean
  /** 是否全屏 */
  fullscreen?: boolean
  /** 主题色 */
  theme?: 'blue' | 'cyan' | 'purple' | 'green'
  /** 动画类型 */
  variant?: 'circle' | 'radar' | 'hexagon' | 'quantum'
}

export const PageLoading: React.FC<PageLoadingProps> = ({
  tip = '加载中...',
  showProgress = false,
  fullscreen = true,
  theme = 'blue',
  variant = 'quantum'
}) => {
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    if (!showProgress) return

    // 模拟加载进度
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return prev
        const increment = Math.random() * 15
        return Math.min(prev + increment, 95)
      })
    }, 300)

    return () => clearInterval(interval)
  }, [showProgress])

  const renderAnimation = () => {
    switch (variant) {
      case 'circle':
        return <CircleAnimation />
      case 'radar':
        return <RadarAnimation />
      case 'hexagon':
        return <HexagonAnimation />
      case 'quantum':
      default:
        return <QuantumAnimation />
    }
  }

  return (
    <div className={`page-loading ${fullscreen ? 'fullscreen' : ''} theme-${theme}`}>
      {/* 背景网格 */}
      <div className="bg-grid">
        <div className="grid-lines" />
      </div>

      {/* 粒子背景 */}
      <div className="particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${3 + Math.random() * 2}s`
          }} />
        ))}
      </div>

      {/* 主加载动画 */}
      <div className="loading-content">
        <div className="animation-wrapper">
          {renderAnimation()}
        </div>

        {/* 加载文案 */}
        <div className="loading-text">
          <div className="text-glitch" data-text={tip}>
            {tip}
          </div>
          {showProgress && (
            <div className="progress-container">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${progress}%` }}
                />
                <div className="progress-glow" style={{ left: `${progress}%` }} />
              </div>
              <div className="progress-text">{Math.floor(progress)}%</div>
            </div>
          )}
        </div>

        {/* 装饰线条 */}
        <div className="deco-lines">
          <div className="line line-1" />
          <div className="line line-2" />
        </div>
      </div>

      {/* 扫描线效果 */}
      <div className="scan-line" />
    </div>
  )
}

/** 量子动画 */
const QuantumAnimation: React.FC = () => (
  <div className="quantum-loader">
    <div className="quantum-ring ring-1" />
    <div className="quantum-ring ring-2" />
    <div className="quantum-ring ring-3" />
    <div className="quantum-core">
      <div className="core-inner" />
      <div className="core-pulse" />
    </div>
    <div className="quantum-particles">
      {Array.from({ length: 8 }).map((_, i) => (
        <div 
          key={i} 
          className="q-particle"
          style={{
            transform: `rotate(${i * 45}deg) translateX(80px)`
          }}
        />
      ))}
    </div>
  </div>
)

/** 圆形动画 */
const CircleAnimation: React.FC = () => (
  <div className="circle-loader">
    <svg viewBox="0 0 100 100">
      <circle className="circle-bg" cx="50" cy="50" r="45" />
      <circle className="circle-progress" cx="50" cy="50" r="45" />
    </svg>
    <div className="circle-center">
      <div className="center-dot" />
    </div>
  </div>
)

/** 雷达动画 */
const RadarAnimation: React.FC = () => (
  <div className="radar-loader">
    <div className="radar-circle circle-1" />
    <div className="radar-circle circle-2" />
    <div className="radar-circle circle-3" />
    <div className="radar-scanner" />
    <div className="radar-blips">
      {Array.from({ length: 5 }).map((_, i) => (
        <div 
          key={i} 
          className="blip"
          style={{
            left: `${20 + Math.random() * 60}%`,
            top: `${20 + Math.random() * 60}%`,
            animationDelay: `${Math.random() * 2}s`
          }}
        />
      ))}
    </div>
  </div>
)

/** 六边形动画 */
const HexagonAnimation: React.FC = () => (
  <div className="hexagon-loader">
    <div className="hex-group">
      {Array.from({ length: 6 }).map((_, i) => (
        <div 
          key={i}
          className="hexagon"
          style={{
            transform: `rotate(${i * 60}deg) translateY(-60px) rotate(-${i * 60}deg)`,
            animationDelay: `${i * 0.15}s`
          }}
        >
          <div className="hex-inner" />
        </div>
      ))}
    </div>
    <div className="hex-center" />
  </div>
)

export default PageLoading

