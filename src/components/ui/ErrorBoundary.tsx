import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Result, Button } from 'antd'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    // Here you could send error to monitoring service like Sentry
    // if (config.sentry.dsn) {
    //   Sentry.captureException(error, { contexts: { errorInfo } })
    // }
  }

  handleReload = () => {
    window.location.reload()
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          height: '100vh', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '20px'
        }}>
          <Result
            status="500"
            title="应用程序出现错误"
            subTitle="抱歉，应用程序遇到了意外错误。请尝试刷新页面或返回首页。"
            extra={
              <div>
                <Button type="primary" onClick={this.handleReload} style={{ marginRight: 8 }}>
                  刷新页面
                </Button>
                <Button onClick={this.handleGoHome}>
                  返回首页
                </Button>
              </div>
            }
          />
        </div>
      )
    }

    return this.props.children
  }
}
