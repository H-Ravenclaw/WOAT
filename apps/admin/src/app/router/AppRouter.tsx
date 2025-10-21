/**
 * 应用路由组件
 * 设计模式：策略模式 - 根据认证状态选择不同的路由策略
 */

import React, { Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '../../services/store/authStore'
import { PageLoading } from '@shared'
import { AdminMainLayout } from '../../components/layouts/AdminMainLayout'

// 懒加载页面
const LoginPage = React.lazy(() => import('../../pages/auth/LoginPage'))
const DashboardPage = React.lazy(() => import('../../pages/dashboard/DashboardPage'))
const UserListPage = React.lazy(() => import('../../pages/system/users/UserListPage'))
const RoleListPage = React.lazy(() => import('../../pages/system/roles/RoleListPage'))
const OrgListPage = React.lazy(() => import('../../pages/system/orgs/OrgListPage'))
const ConfigListPage = React.lazy(() => import('../../pages/system/configs/ConfigListPage'))
const DeviceListPage = React.lazy(() => import('../../pages/iot/devices/DeviceListPage'))
const ProductListPage = React.lazy(() => import('../../pages/iot/products/ProductListPage'))
const VideoMonitorPage = React.lazy(() => import('../../pages/video/monitor/VideoMonitorPage'))
const CameraListPage = React.lazy(() => import('../../pages/video/cameras/CameraListPage'))
const RealtimeDataPage = React.lazy(() => import('../../pages/iot/monitor/RealtimeDataPage'))
const UserProfile = React.lazy(() => import('../../pages/account/profile/UserProfile'))
const ChangePassword = React.lazy(() => import('../../pages/account/password/ChangePassword'))

export const AppRouter: React.FC = () => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)

  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        {/* 认证相关路由 */}
        <Route>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? 
                <Navigate to="/dashboard" replace /> : 
                <LoginPage />
            } 
          />
        </Route>

        {/* 主应用路由 */}
        {isAuthenticated ? (
          <Route path="/" element={<AdminMainLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="system/users" element={<UserListPage />} />
            <Route path="system/roles" element={<RoleListPage />} />
            <Route path="system/orgs" element={<OrgListPage />} />
            <Route path="system/configs" element={<ConfigListPage />} />
            <Route path="iot/devices" element={<DeviceListPage />} />
            <Route path="iot/products" element={<ProductListPage />} />
            <Route path="iot/monitor" element={<RealtimeDataPage />} />
            <Route path="video/monitor" element={<VideoMonitorPage />} />
            <Route path="video/cameras" element={<CameraListPage />} />
            <Route path="account/profile" element={<UserProfile />} />
            <Route path="account/password" element={<ChangePassword />} />
          </Route>
        ) : (
          <Route path="/*" element={<Navigate to="/login" replace />} />
        )}

        {/* 404处理 */}
        <Route 
          path="*" 
          element={
            <div className="flex-center" style={{ height: '100vh' }}>
              <div className="text-center">
                <h1>404</h1>
                <p>页面不存在</p>
              </div>
            </div>
          } 
        />
      </Routes>
    </Suspense>
  )
}
