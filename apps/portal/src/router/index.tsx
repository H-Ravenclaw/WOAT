import React, { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import { PageLoading } from '@shared'

// Lazy load pages for better code-splitting
const Home = lazy(() => import('@/pages/Home'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const WaveScenePage = lazy(() => import('@/pages/WaveScenePage'))
const DarnGridPage = lazy(() => import('@/pages/DarnGridPage'))

export function AppRouter() {
  return (
    <Suspense fallback={<PageLoading />}> {/* 预留懒加载一致性 */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/wave" element={<WaveScenePage />} />
        <Route path="/darngrid" element={<DarnGridPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
