import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { PageLoading } from '@shared'
import { ProtectedRoute } from '@shared'
import { useAuthStore } from '@/stores/authStore'
import { AppLayout } from '@/components/layout/AppLayout'
import { useMemo } from 'react'

// Lazy load pages for better code-splitting
const Home = lazy(() => import('@/pages/Home'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const WaveScenePage = lazy(() => import('@/pages/moonscape/WaveScenePage'))
const VisualizingFunctions = lazy(() => import('@/pages/moonscape/visualizingFunctions'))
const Lighting = lazy(() => import('@/pages/moonscape/Lighting'))
const SDF = lazy(() => import('@/pages/moonscape/SDF'))
const CloudyDay = lazy(() => import('@/pages/moonscape/CloudyDay'))
const Noise = lazy(() => import('@/pages/moonscape/Noise'))
const Landscape = lazy(() => import('@/pages/moonscape/Landscape'))
const Login = lazy(() => import('@/pages/login'))
const Screen = lazy(() => import('@/pages/screens/w'))
const Photovoltaic2D = lazy(() => import('@/pages/screens/Photovoltaic2D'))

export function AppRouter() {
  const authState = useAuthStore((s) => s)
  const isAuthed = useAuthStore((s) => !!s.user)
  const isReady = useAuthStore((s) => s.initialized)
  
  const adminHome = useMemo(() => {
    const ADMIN_BASE_PATH = import.meta.env.VITE_ADMIN_BASE_PATH
    return ADMIN_BASE_PATH || '/cm'
  }, [])
  
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Root redirect - redirect to admin app if authenticated */}
        <Route path="/" element={
          isAuthed ? (
            <Navigate to={adminHome} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        } />
        
        {/* Protected routes */}
        <Route element={<ProtectedRoute isAuthenticated={isAuthed} isReady={isReady} pending={<PageLoading />}><AppLayout /></ProtectedRoute>}>
          <Route path="/home" element={<Home />} />
          <Route path="/wave" element={<WaveScenePage />} />
          <Route path="/visualizingfunctions" element={<VisualizingFunctions />} />
          <Route path="/lighting" element={<Lighting />} />
          <Route path="/screen" element={<Screen />} />
          <Route path="/photovoltaic2d" element={<Photovoltaic2D />} />
        </Route>
        <Route path="/sdf" element={<SDF />} />
        <Route path="/noise" element={<Noise />} />
        <Route path="/landscape" element={<Landscape />} />
        <Route path="/cloudyday" element={<CloudyDay />} />
        
        {/* 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
