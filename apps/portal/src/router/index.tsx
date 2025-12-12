import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy, useEffect, useRef } from 'react'
import { PageLoading } from '@shared'
import { ProtectedRoute } from '@shared'
import { useAuthStore } from '@/stores/authStore'
import { AppLayout } from '@/components/layout/AppLayout'
import { getAdminHomeUrl } from '@shared'

// Lazy load pages for better code-splitting
const Home = lazy(() => import('@/pages/Home'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const WaveScenePage = lazy(() => import('@/pages/moonscape/WaveScenePage'))
const VisualizingFunctions = lazy(() => import('@/pages/moonscape/visualizingFunctions'))
const Lighting = lazy(() => import('@/pages/moonscape/Lighting'))
const SDF = lazy(() => import('@/pages/moonscape/SDF'))
const RayMarching = lazy(() => import('@/pages/moonscape/RayMarching'))
const CloudyDay = lazy(() => import('@/pages/moonscape/CloudyDay'))
const Noise = lazy(() => import('@/pages/moonscape/Noise'))
const Landscape = lazy(() => import('@/pages/moonscape/Landscape'))
const Login = lazy(() => import('@/pages/login'))
const Photovoltaic2D = lazy(() => import('@/pages/screens/Scenes/Photovoltaic2D'))
const AllSkyImager = lazy(() => import('@/pages/screens/Scenes/AllSkyImager'))
const RoutineA = lazy(() => import('@/pages/screens/Routine/a'))
const RoutineB = lazy(() => import('@/pages/screens/Routine/b'))
const RoutineC = lazy(() => import('@/pages/screens/Routine/c'))
const RoutineD = lazy(() => import('@/pages/screens/Routine/da'))
const Demo = lazy(() => import('@shared').then(module => ({ default: module.PageLoadingDemo })))

// Component for external redirect
function ExternalRedirect({ to }: { to: string }) {
  const hasRedirected = useRef(false)
  
  useEffect(() => {
    if (!hasRedirected.current) {
      hasRedirected.current = true
      // 在开发环境中，跳转到 admin 应用的完整 URL
      if (import.meta.env.DEV) {
        const adminUrl = import.meta.env.VITE_ADMIN_URL
        if (!adminUrl) {
          throw new Error('VITE_ADMIN_URL environment variable is required in development mode')
        }
        window.location.href = `${adminUrl.replace(/\/$/, '')}/iot/devices/dtu`
      } else {
        // 生产环境中，跳转到相对路径
        window.location.href = to
      }
    }
  }, [to])
  
  return <PageLoading />
}

export function AppRouter() {
  const isAuthed = useAuthStore((s) => !!s.user)
  const isReady = useAuthStore((s) => s.initialized)

  if (!isReady) {
    return <PageLoading />
  }

  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/screens/asi" element={<AppLayout><AllSkyImager /></AppLayout>} />
        
        {/* Root path - redirect to login, never auto-redirect to Admin */}
        {/* 🔥 让 Login 组件在登录成功后手动跳转到 Admin */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Protected routes - allow normal access to portal pages */}
        <Route element={<ProtectedRoute isAuthenticated={isAuthed} isReady={isReady}><AppLayout /></ProtectedRoute>}>
          <Route path="/home" element={<Home />} />
          <Route path="/moonscape">
            <Route path="wave-scene" element={<WaveScenePage />} />
            <Route path="visualizing-functions" element={<VisualizingFunctions />} />
            <Route path="lighting" element={<Lighting />} />
            <Route path="sdf" element={<SDF />} />
            <Route path="raymarching" element={<RayMarching />} />
            <Route path="cloudy-day" element={<CloudyDay />} />
            <Route path="noise" element={<Noise />} />
            <Route path="landscape" element={<Landscape />} />
          </Route>
          <Route path="/screens">
            <Route path="photovoltaic2d" element={<Photovoltaic2D />} />
            {/* <Route path="asi" element={<AllSkyImager />} /> */}
            <Route path="a" element={<RoutineA />} />
            <Route path="b" element={<RoutineB />} />
            <Route path="c" element={<RoutineC />} />
            <Route path="d" element={<RoutineD />} />
          </Route>
          <Route path="/demo" element={<Demo />} />
        </Route>
        
        {/* 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
