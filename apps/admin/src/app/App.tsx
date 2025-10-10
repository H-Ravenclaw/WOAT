/**
 * 主应用组件
 * 设计模式：门面模式 - 提供统一的应用入口
 */

import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AppRouter } from './router/AppRouter'
import { ErrorBoundary } from '../shared/components/ErrorBoundary'

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter 
        basename="/cm"
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <AppRouter />
      </BrowserRouter>
    </ErrorBoundary>
  )
}
