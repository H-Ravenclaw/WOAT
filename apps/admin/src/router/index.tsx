import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { Spin } from 'antd'

import { ProtectedRoute } from './ProtectedRoute'
import { AppLayout } from '@/components/layout/AppLayout'

// Lazy load pages
const Login = lazy(() => import('@/features/auth/pages/LoginPage'))
const Dashboard = lazy(() => import('@/features/dashboard/pages/DashboardPage'))
const DeviceList = lazy(() => import('@/features/devices/pages/DeviceListPage'))
const UserList = lazy(() => import('@/features/users/pages/UserListPage'))
const NotFound = lazy(() => import('@/features/common/pages/NotFoundPage'))
const LinkedExamplePage = lazy(() => import('@/features/example/pages/LinkedExamplePage'))

// Loading component
const PageLoading = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '200px' 
  }}>
    <Spin size="large" />
  </div>
)

export function AppRouter() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected routes */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/devices" element={<DeviceList />} />
          <Route path="/users" element={<UserList />} />
          <Route path="/example/linked" element={<LinkedExamplePage />} />
        </Route>
        
        {/* 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}

