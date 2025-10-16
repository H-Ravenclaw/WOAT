import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AppRouter } from '@/router'
import { RouteListener } from '@woat/shared'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Leva } from 'leva'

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
        {/* Mount a single Leva panel globally */}
        <Leva collapsed />
      </BrowserRouter>
    </ErrorBoundary>
  )
}
