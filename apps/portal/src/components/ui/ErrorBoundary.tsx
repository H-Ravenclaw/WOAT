import { Component, ErrorInfo, ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean; error?: Error }

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Portal ErrorBoundary:', error, errorInfo)
  }

  handleReload = () => window.location.reload()
  handleGoHome = () => (window.location.href = '/')

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ maxWidth: 480, textAlign: 'center' }}>
            <h2>应用出现错误</h2>
            <p style={{ color: '#666' }}>请尝试刷新页面或返回首页。</p>
            <div style={{ marginTop: 16 }}>
              <button onClick={this.handleReload} style={{ marginRight: 8 }}>刷新页面</button>
              <button onClick={this.handleGoHome}>返回首页</button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
