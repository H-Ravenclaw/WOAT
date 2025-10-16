/**
 * PageLoading 组件演示页面
 * 展示各种配置和使用场景
 */

import React, { useState } from 'react'
import { PageLoading, PageLoadingProps } from './index'
// import './Demo.scss'

export const PageLoadingDemo: React.FC = () => {
  const [config, setConfig] = useState<PageLoadingProps>({
    tip: '加载中...',
    showProgress: false,
    fullscreen: false,
    theme: 'blue',
    variant: 'quantum'
  })

  const variants: Array<PageLoadingProps['variant']> = ['quantum', 'circle', 'radar', 'hexagon']
  const themes: Array<PageLoadingProps['theme']> = ['blue', 'cyan', 'purple', 'green']

  const demoScenarios = [
    {
      name: '路由加载',
      config: {
        tip: '正在验证身份...',
        showProgress: true,
        variant: 'quantum' as const,
        theme: 'blue' as const
      }
    },
    {
      name: '数据加载',
      config: {
        tip: '正在加载数据...',
        showProgress: false,
        variant: 'circle' as const,
        theme: 'cyan' as const
      }
    },
    {
      name: '系统初始化',
      config: {
        tip: '系统初始化中...',
        showProgress: true,
        variant: 'radar' as const,
        theme: 'purple' as const
      }
    },
    {
      name: '文件上传',
      config: {
        tip: '正在上传文件...',
        showProgress: true,
        variant: 'hexagon' as const,
        theme: 'green' as const
      }
    }
  ]

  return (
    <div className="page-loading-demo">
      <div className="demo-header">
        <h1>PageLoading 组件演示</h1>
        <p>精美大方、具有丰富高级动画的科技感加载组件</p>
      </div>

      {/* 配置面板 */}
      <div className="demo-controls">
        <h2>配置选项</h2>
        
        <div className="control-group">
          <label>加载文案</label>
          <input
            type="text"
            value={config.tip}
            onChange={(e) => setConfig({ ...config, tip: e.target.value })}
            placeholder="请输入加载文案"
          />
        </div>

        <div className="control-group">
          <label>动画类型</label>
          <div className="radio-group">
            {variants.map(variant => (
              <label key={variant} className="radio-item">
                <input
                  type="radio"
                  name="variant"
                  checked={config.variant === variant}
                  onChange={() => setConfig({ ...config, variant })}
                />
                <span>{variant}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label>主题色</label>
          <div className="radio-group">
            {themes.map(theme => (
              <label key={theme} className="radio-item">
                <input
                  type="radio"
                  name="theme"
                  checked={config.theme === theme}
                  onChange={() => setConfig({ ...config, theme })}
                />
                <span className={`theme-badge theme-${theme}`}>{theme}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label className="checkbox-item">
            <input
              type="checkbox"
              checked={config.showProgress}
              onChange={(e) => setConfig({ ...config, showProgress: e.target.checked })}
            />
            <span>显示进度条</span>
          </label>
        </div>

        <div className="control-group">
          <label className="checkbox-item">
            <input
              type="checkbox"
              checked={config.fullscreen}
              onChange={(e) => setConfig({ ...config, fullscreen: e.target.checked })}
            />
            <span>全屏模式</span>
          </label>
        </div>
      </div>

      {/* 预览区域 */}
      <div className="demo-preview">
        <h2>实时预览</h2>
        <div className="preview-container" style={{ height: config.fullscreen ? '100vh' : '500px' }}>
          <PageLoading {...config} />
        </div>
      </div>

      {/* 使用场景示例 */}
      <div className="demo-scenarios">
        <h2>使用场景</h2>
        <div className="scenario-grid">
          {demoScenarios.map((scenario, index) => (
            <div key={index} className="scenario-card">
              <h3>{scenario.name}</h3>
              <div className="scenario-preview">
                <PageLoading {...scenario.config} fullscreen={false} />
              </div>
              <div className="scenario-code">
                <pre>{`<PageLoading
  tip="${scenario.config.tip}"
  variant="${scenario.config.variant}"
  theme="${scenario.config.theme}"
  ${scenario.config.showProgress ? 'showProgress' : ''}
/>`}</pre>
              </div>
              <button
                className="apply-btn"
                onClick={() => setConfig({ ...scenario.config, fullscreen: config.fullscreen })}
              >
                应用配置
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 代码示例 */}
      <div className="demo-code">
        <h2>代码示例</h2>
        
        <div className="code-section">
          <h3>基础用法</h3>
          <pre>{`import { PageLoading } from '@shared'

<PageLoading />`}</pre>
        </div>

        <div className="code-section">
          <h3>完整配置</h3>
          <pre>{`<PageLoading
  tip="系统初始化中..."
  showProgress
  variant="quantum"
  theme="blue"
  fullscreen
/>`}</pre>
        </div>

        <div className="code-section">
          <h3>在路由保护中使用</h3>
          <pre>{`import { ProtectedRoute, PageLoading } from '@shared'

<ProtectedRoute
  isAuthenticated={!!user}
  isReady={initialized}
  pending={
    <PageLoading 
      tip="正在验证身份..." 
      showProgress 
    />
  }
>
  <AppLayout />
</ProtectedRoute>`}</pre>
        </div>
      </div>

      {/* 当前配置代码 */}
      <div className="demo-current">
        <h2>当前配置代码</h2>
        <pre>{`<PageLoading
  tip="${config.tip}"
  variant="${config.variant}"
  theme="${config.theme}"
  ${config.showProgress ? 'showProgress' : ''}
  ${config.fullscreen ? 'fullscreen' : ''}
/>`}</pre>
      </div>
    </div>
  )
}

export default PageLoadingDemo

