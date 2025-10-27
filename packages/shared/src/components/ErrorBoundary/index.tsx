/**
 * ErrorBoundary 组件
 * 捕获 React 组件树中的错误，并显示降级 UI
 * 
 * 功能：
 * - 捕获组件错误
 * - 错误上报（可配置）
 * - 用户友好的错误提示
 * - 错误恢复机制
 * - 开发/生产环境不同处理
 */

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Button, Result, Card, Typography, Collapse, Space } from 'antd'
import { ReloadOutlined, BugOutlined, HomeOutlined } from '@ant-design/icons'
import './index.scss'

const { Paragraph, Text } = Typography
const { Panel } = Collapse

// ========================================
// 类型定义
// ========================================

export interface ErrorBoundaryProps {
  /**
   * 子组件
   */
  children: ReactNode

  /**
   * 自定义降级 UI
   */
  fallback?: ReactNode | ((error: Error, errorInfo: ErrorInfo, reset: () => void) => ReactNode)

  /**
   * 错误上报函数
   * @param error 错误对象
   * @param errorInfo 错误信息（包含组件栈）
   */
  onError?: (error: Error, errorInfo: ErrorInfo) => void

  /**
   * 是否在捕获错误后自动重试
   */
  autoRetry?: boolean

  /**
   * 重试次数限制
   */
  maxRetries?: number

  /**
   * 重试延迟（毫秒）
   */
  retryDelay?: number

  /**
   * 是否显示错误详情（开发模式）
   */
  showErrorDetails?: boolean

  /**
   * 错误边界级别
   * - 'page': 页面级（显示完整错误页面）
   * - 'section': 区块级（显示区块错误）
   * - 'component': 组件级（显示组件错误）
   */
  level?: 'page' | 'section' | 'component'

  /**
   * 自定义错误标题
   */
  title?: string

  /**
   * 自定义错误描述
   */
  description?: string

  /**
   * 重置后的回调
   */
  onReset?: () => void
}

export interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
  retryCount: number
  isRetrying: boolean
}

// ========================================
// ErrorBoundary 组件
// ========================================

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryTimer: NodeJS.Timeout | null = null

  static defaultProps = {
    autoRetry: false,
    maxRetries: 3,
    retryDelay: 1000,
    showErrorDetails: import.meta.env.DEV,
    level: 'page' as const,
  }

  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
      isRetrying: false,
    }
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const { onError, autoRetry, maxRetries, retryDelay } = this.props
    const { retryCount } = this.state

    // 更新错误信息
    this.setState({ errorInfo })

    // 错误上报
    if (onError) {
      try {
        onError(error, errorInfo)
      } catch (reportError) {
        console.error('错误上报失败:', reportError)
      }
    }

    // 控制台输出错误（包含组件栈）
    console.error('ErrorBoundary 捕获错误:', error)
    console.error('组件栈:', errorInfo.componentStack)

    // 自动重试逻辑
    if (autoRetry && retryCount < (maxRetries || 3)) {
      this.setState({ isRetrying: true })

      this.retryTimer = setTimeout(() => {
        console.log(`尝试自动恢复 (${retryCount + 1}/${maxRetries})...`)
        this.handleReset()
      }, retryDelay || 1000)
    }
  }

  componentWillUnmount() {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer)
    }
  }

  /**
   * 重置错误边界
   */
  handleReset = () => {
    const { onReset } = this.props
    const { retryCount } = this.state

    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: retryCount + 1,
      isRetrying: false,
    })

    if (onReset) {
      onReset()
    }
  }

  /**
   * 刷新页面
   */
  handleReload = () => {
    window.location.reload()
  }

  /**
   * 返回首页
   */
  handleGoHome = () => {
    window.location.href = '/'
  }

  /**
   * 渲染错误 UI
   */
  renderError() {
    const { level, title, description, showErrorDetails, fallback } = this.props
    const { error, errorInfo, isRetrying } = this.state

    // 使用自定义降级 UI
    if (fallback) {
      if (typeof fallback === 'function') {
        return fallback(error!, errorInfo!, this.handleReset)
      }
      return fallback
    }

    // 不同级别的错误 UI
    const errorTitle = title || this.getDefaultTitle()
    const errorDescription = description || this.getDefaultDescription()

    if (level === 'page') {
      return (
        <div className="error-boundary error-boundary--page">
          <Result
            status="error"
            title={errorTitle}
            subTitle={errorDescription}
            extra={
              <Space>
                <Button type="primary" icon={<ReloadOutlined />} onClick={this.handleReset} loading={isRetrying}>
                  重新加载
                </Button>
                <Button icon={<HomeOutlined />} onClick={this.handleGoHome}>
                  返回首页
                </Button>
              </Space>
            }
          >
            {showErrorDetails && this.renderErrorDetails()}
          </Result>
        </div>
      )
    }

    if (level === 'section') {
      return (
        <Card className="error-boundary error-boundary--section">
          <Result
            status="warning"
            title={errorTitle}
            subTitle={errorDescription}
            extra={
              <Button type="primary" icon={<ReloadOutlined />} onClick={this.handleReset} loading={isRetrying}>
                重新加载
              </Button>
            }
          >
            {showErrorDetails && this.renderErrorDetails()}
          </Result>
        </Card>
      )
    }

    // component 级别
    return (
      <Card className="error-boundary error-boundary--component" size="small">
        <div style={{ textAlign: 'center', padding: '16px' }}>
          <BugOutlined style={{ fontSize: 32, color: '#ff4d4f', marginBottom: 8 }} />
          <div style={{ marginBottom: 8 }}>
            <Text strong>{errorTitle}</Text>
          </div>
          <div style={{ marginBottom: 12 }}>
            <Text type="secondary">{errorDescription}</Text>
          </div>
          <Button size="small" icon={<ReloadOutlined />} onClick={this.handleReset} loading={isRetrying}>
            重新加载
          </Button>
          {showErrorDetails && this.renderErrorDetails()}
        </div>
      </Card>
    )
  }

  /**
   * 渲染错误详情（开发模式）
   */
  renderErrorDetails() {
    const { error, errorInfo } = this.state

    if (!error) return null

    return (
      <div style={{ marginTop: 16, textAlign: 'left' }}>
        <Collapse>
          <Panel header="错误详情（开发模式）" key="error-details">
            <Paragraph>
              <Text strong>错误信息：</Text>
              <br />
              <Text code>{error.message}</Text>
            </Paragraph>

            {error.stack && (
              <Paragraph>
                <Text strong>错误堆栈：</Text>
                <br />
                <pre style={{ fontSize: 12, background: '#f5f5f5', padding: 8, borderRadius: 4, overflow: 'auto' }}>
                  {error.stack}
                </pre>
              </Paragraph>
            )}

            {errorInfo && errorInfo.componentStack && (
              <Paragraph>
                <Text strong>组件栈：</Text>
                <br />
                <pre style={{ fontSize: 12, background: '#f5f5f5', padding: 8, borderRadius: 4, overflow: 'auto' }}>
                  {errorInfo.componentStack}
                </pre>
              </Paragraph>
            )}
          </Panel>
        </Collapse>
      </div>
    )
  }

  /**
   * 获取默认标题
   */
  getDefaultTitle() {
    const { level } = this.props
    if (level === 'page') return '页面加载失败'
    if (level === 'section') return '模块加载失败'
    return '组件加载失败'
  }

  /**
   * 获取默认描述
   */
  getDefaultDescription() {
    const { level } = this.props
    if (level === 'page') return '页面遇到了一些问题，请尝试重新加载或返回首页'
    if (level === 'section') return '该模块遇到了一些问题，请尝试重新加载'
    return '该组件遇到了一些问题'
  }

  render() {
    const { hasError } = this.state
    const { children } = this.props

    if (hasError) {
      return this.renderError()
    }

    return children
  }
}

// ========================================
// withErrorBoundary HOC
// ========================================

/**
 * 高阶组件：为组件添加错误边界
 * 
 * @example
 * ```tsx
 * const MyComponentWithErrorBoundary = withErrorBoundary(MyComponent, {
 *   level: 'component',
 *   onError: (error) => console.error(error)
 * })
 * ```
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  )

  WrappedComponent.displayName = `WithErrorBoundary(${Component.displayName || Component.name || 'Component'})`

  return WrappedComponent
}

export default ErrorBoundary

