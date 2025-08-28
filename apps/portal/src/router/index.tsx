import React, { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ProtectedRoute } from '@shared'
import { PageLoading } from '@shared'

// Lazy load pages for better code-splitting
const Home = lazy(() => import('@/pages/Home'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const WaveScenePage = lazy(() => import('@/pages/WaveScenePage'))
const VisualizingFunctions = lazy(() => import('@/pages/visualizingFunctions'))
const Lighting = lazy(() => import('@/pages/Lighting'))
const SDF = lazy(() => import('@/pages/SDF'))
const Login = lazy(() => import('@/pages/Login'))

export function AppRouter() {
  return (
    <Suspense fallback={<PageLoading />}> {/* 预留懒加载一致性 */}
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected routes */}
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/wave" element={<ProtectedRoute><WaveScenePage /></ProtectedRoute>} />
        <Route path="/visualizingfunctions" element={<ProtectedRoute><VisualizingFunctions /></ProtectedRoute>} />
        <Route path="/lighting" element={<ProtectedRoute><Lighting /></ProtectedRoute>} />
        <Route path="/sdf" element={<ProtectedRoute><SDF /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
