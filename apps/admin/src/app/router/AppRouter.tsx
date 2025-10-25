/**
 * 应用路由组件
 * 设计模式：策略模式 - 根据认证状态选择不同的路由策略
 */

import React, { Suspense, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '../../services/store/authStore'
import { PageLoading } from '@shared'
import { AdminMainLayout } from '../../components/layouts/AdminMainLayout'

// Portal登录页重定向组件
const PortalLoginRedirect: React.FC = () => {
  useEffect(() => {
    const portalLoginUrl = import.meta.env.DEV 
      ? import.meta.env.VITE_PORTAL_URL
      : '/login'
    
    console.log(' 未登录，跳转到Portal登录页:', portalLoginUrl)
    window.location.href = portalLoginUrl
  }, [])
  
  return <PageLoading />
}

// 懒加载页面
const LoginPage = React.lazy(() => import('../../pages/auth/LoginPage'))
const DashboardPage = React.lazy(() => import('../../pages/dashboard/DashboardPage'))
const UserListPage = React.lazy(() => import('../../pages/system/users/UserListPage'))
const RoleListPage = React.lazy(() => import('../../pages/system/roles/RoleListPage'))
const OrgListPage = React.lazy(() => import('../../pages/system/orgs/OrgListPage'))
const ConfigListPage = React.lazy(() => import('../../pages/system/configs/ConfigListPage'))
const DeviceListPage = React.lazy(() => import('../../pages/iot/devices/DeviceListPage'))
const ProductListPage = React.lazy(() => import('../../pages/iot/products/ProductListPage'))
const GatewayListPage = React.lazy(() => import('../../pages/iot/gateways/GatewayListPage'))
const DeviceGroupListPage = React.lazy(() => import('../../pages/iot/device-groups/DeviceGroupListPage'))
const ProtocolListPage = React.lazy(() => import('../../pages/iot/protocol/ProtocolListPage'))
const CollectTaskListPage = React.lazy(() => import('../../pages/iot/collect-task/CollectTaskListPage'))
const CollectDataPage = React.lazy(() => import('../../pages/iot/collect-data/CollectDataPage'))
const AlarmConfigPage = React.lazy(() => import('../../pages/iot/alarm-config/AlarmConfigPage'))
const AlarmRecordPage = React.lazy(() => import('../../pages/iot/alarm-record/AlarmRecordPage'))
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
            <Route index element={<Navigate to="/iot/devices/dtu" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="system/users" element={<UserListPage />} />
            <Route path="system/roles" element={<RoleListPage />} />
            <Route path="system/orgs" element={<OrgListPage />} />
            <Route path="system/configs" element={<ConfigListPage />} />
            {/* 设备管理子菜单 */}
            <Route path="iot/devices/direct" element={<DeviceListPage />} />
            <Route path="iot/devices/dtu" element={<DeviceListPage />} />
            <Route path="iot/devices/plc" element={<DeviceListPage />} />
            <Route path="iot/devices/mqtt" element={<DeviceListPage />} />
            <Route path="iot/devices/modbus" element={<DeviceListPage />} />
            {/* IoT管理 */}
            <Route path="iot/products" element={<ProductListPage />} />
            <Route path="iot/protocol" element={<ProtocolListPage />} />
            <Route path="iot/gateways" element={<GatewayListPage />} />
            <Route path="iot/device-groups" element={<DeviceGroupListPage />} />
            <Route path="iot/collect-task" element={<CollectTaskListPage />} />
            <Route path="iot/collect-data" element={<CollectDataPage />} />
            <Route path="iot/monitor" element={<RealtimeDataPage />} />
            <Route path="alarm/config" element={<AlarmConfigPage />} />
            <Route path="alarm/record" element={<AlarmRecordPage />} />
            <Route path="video/monitor" element={<VideoMonitorPage />} />
            <Route path="video/cameras" element={<CameraListPage />} />
            <Route path="account/profile" element={<UserProfile />} />
            <Route path="account/password" element={<ChangePassword />} />
          </Route>
        ) : (
          // 未登录时跳转到Portal登录页
          <Route path="/*" element={<PortalLoginRedirect />} />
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
