import { Routes, Route } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { PageLoading } from '@shared'
import { ProtectedRoute } from '@shared'
import { useAuthStore } from '@/stores/authStore'
import { AppLayout } from '@/components/layout/AppLayout'

// Lazy load pages for better code-splitting
const Home = lazy(() => import('@/pages/Home'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const WaveScenePage = lazy(() => import('@/pages/WaveScenePage'))
const VisualizingFunctions = lazy(() => import('@/pages/visualizingFunctions'))
const Lighting = lazy(() => import('@/pages/Lighting'))
const SDF = lazy(() => import('@/pages/SDF'))
const Login = lazy(() => import('@/pages/login'))
const Screen = lazy(() => import('@/pages/screens/w'))

export function AppRouter() {
  const isAuthed = useAuthStore((s) => !!s.user)
  const isReady = useAuthStore((s) => s.initialized)
  
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected routes */}
        <Route element={<ProtectedRoute isAuthenticated={isAuthed} isReady={isReady} pending={<PageLoading />}><AppLayout /></ProtectedRoute>}>
          <Route path="/" element={<Home />} />
          <Route path="/wave" element={<WaveScenePage />} />
          <Route path="/visualizingfunctions" element={<VisualizingFunctions />} />
          <Route path="/lighting" element={<Lighting />} />
          <Route path="/screen" element={<Screen />} />
        </Route>
        <Route path="/sdf" element={<SDF />} />
        
        {/* 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
