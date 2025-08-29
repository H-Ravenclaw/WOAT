import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { PageLoading } from '@shared'

import { ProtectedRoute } from '@shared'
import { useAuthStore } from '@/stores/authStore'
import { AppLayout } from '@/components/layout/AppLayout'

// Lazy load pages
const Login = lazy(() => import('@/features/auth/pages/LoginPage'))
const Dashboard = lazy(() => import('@/features/dashboard/pages/DashboardPage'))
const DeviceList = lazy(() => import('@/features/devices/pages/DeviceListPage'))
const UserList = lazy(() => import('@/features/users/pages/UserListPage'))
const NotFound = lazy(() => import('@/features/common/pages/NotFoundPage'))
const LinkedExamplePage = lazy(() => import('@/features/example/pages/LinkedExamplePage'))
// const Demo = lazy(() => import('@/features/demo/pages'))

// Loading component (shared)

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
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/devices" element={<DeviceList />} />
          <Route path="/users" element={<UserList />} />
          <Route path="/example/linked" element={<LinkedExamplePage />} />
        </Route>
        <Route path="/demo" element={<LinkedExamplePage />} />
        
        {/* 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}

