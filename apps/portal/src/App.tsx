import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AppRouter } from '@/router'
import { RouteListener } from '@shared'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Leva } from 'leva'
import { routeTitles, titleConfig } from '@/config/routeTitles'

export default function App() {
  const routerBasename = import.meta.env.DEV ? '/' : '/dashboard'

  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const { pathname, search, hash } = window.location
    if (pathname.startsWith('/dashboard')) {
      const normalizedPath = pathname.replace('/dashboard', '') || '/'
      const nextUrl = `${normalizedPath}${search}${hash}`
      if (nextUrl !== pathname + search + hash) {
        window.history.replaceState(null, '', nextUrl)
      }
    }
  }

  return (
    <ErrorBoundary>
      <BrowserRouter
        basename={routerBasename}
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
