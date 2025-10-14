/**
 * 错误边界组件
 * 用于捕获 React 组件树中的错误
 */

import React, { Component, ErrorInfo, ReactNode } from 'react'
import './index.scss'

interface Props {
  children: ReactNode
  /** 自定义错误回退 UI */
  fallback?: ReactNode
  /** 错误回调 */
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

interface State {
  hasError: boolean
  error: Error | null
}

/**
 * 错误边界组件
 * 
 * 使用示例：
 * ```tsx
 * <ErrorBoundary>
 *   <App />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null
    }
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    // 调用错误回调
    this.props.onError?.(error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null
    })
  }

  render() {
    if (this.state.hasError) {
      // 使用自定义回退 UI
      if (this.props.fallback) {
        return this.props.fallback
      }

      // 默认错误 UI
      return (
        <div className="error-boundary">
          <div className="error-content">
            <div className="error-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10" strokeWidth="2" />
                <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2" strokeLinecap="round" />
                <circle cx="12" cy="16" r="1" fill="currentColor" />
              </svg>
            </div>
            
            <h1 className="error-title">应用遇到了一些问题</h1>
            
            <p className="error-message">
              {this.state.error?.message || '未知错误'}
            </p>
            
            <div className="error-actions">
              <button 
                className="btn-primary" 
                onClick={this.handleReload}
              >
                重新加载
              </button>
              
              <button 
                className="btn-secondary" 
                onClick={this.handleReset}
              >
                返回应用
              </button>
            </div>
            
            {(import.meta as any).env?.DEV && this.state.error && (
              <details className="error-details">
                <summary>错误详情</summary>
                <pre>{this.state.error.stack}</pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary

