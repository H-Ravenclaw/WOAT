import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AppRouter } from '@/router'
import { RouteListener } from '@woat/shared'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Leva } from 'leva'
import { routeTitles, titleConfig } from '@/config/routeTitles'

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter
        basename="/dashboard"
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <RouteListener 
          routeTitles={routeTitles}
          titlePrefix={titleConfig.prefix}
          titleSuffix={titleConfig.suffix}
        />
        <AppRouter />
        {/* Mount a single Leva panel globally */}
        <Leva collapsed />
      </BrowserRouter>
    </ErrorBoundary>
  )
}
