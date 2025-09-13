import React from 'react'
import { HashRouter } from 'react-router-dom'
import { AppRouter } from '@/router'
import { RouteListener } from '@shared'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Leva } from 'leva'

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <RouteListener />
        <AppRouter />
        {/* Mount a single Leva panel globally */}
        <Leva collapsed />
      </HashRouter>
    </ErrorBoundary>
  )
}
