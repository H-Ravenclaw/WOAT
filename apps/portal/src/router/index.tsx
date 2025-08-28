import React, { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import { PageLoading } from '@shared'

// Lazy load pages for better code-splitting
const Home = lazy(() => import('@/pages/Home'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const WaveScenePage = lazy(() => import('@/pages/WaveScenePage'))
const VisualizingFunctions = lazy(() => import('@/pages/visualizingFunctions'))
const Lighting = lazy(() => import('@/pages/Lighting'))
const SDF = lazy(() => import('@/pages/SDF'))

export function AppRouter() {
  return (
    <Suspense fallback={<PageLoading />}> {/* 预留懒加载一致性 */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/wave" element={<WaveScenePage />} />
        <Route path="/visualizingfunctions" element={<VisualizingFunctions />} />
        <Route path="/lighting" element={<Lighting />} />
        <Route path="/sdf" element={<SDF />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
