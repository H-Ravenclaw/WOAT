/**
 * 错误边界组件
 * 设计模式：边界模式 - 隔离错误影响范围
 */

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Result, Button } from 'antd'

interface Props {
  children?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('应用错误:', error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      return (
        <Result
          status="500"
          title="应用出现错误"
          subTitle="抱歉，应用遇到了意外错误"
          extra={
            <Button 
              type="primary"
              onClick={() => window.location.reload()}
            >
              刷新页面
            </Button>
          }
        />
      )
    }

    return this.props.children
  }
}
