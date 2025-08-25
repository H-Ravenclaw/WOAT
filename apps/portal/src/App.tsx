import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AppRouter } from '@/router'
import { RouteListener } from '@shared'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <RouteListener />
        <AppRouter />
      </BrowserRouter>
    </ErrorBoundary>
  )
}
