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
    const currentPath = window.location.pathname
    
    // 🔥 如果当前已经在 Portal 路径（/dashboard/*），说明应该由 Portal 应用处理
    // 如果 Admin 应用被错误加载了 Portal 路径，直接跳转到 Portal（全页面刷新）
    if (currentPath.startsWith('/dashboard')) {
      // 🔥 已经在 Portal 路径，但 Admin 应用被加载了，需要跳转到 Portal 应用
      const portalUrl = import.meta.env.DEV 
        ? `${import.meta.env.VITE_PORTAL_URL}${currentPath}`
        : currentPath
      
      // 全页面跳转，让 Portal 应用加载
      window.location.replace(portalUrl)
      return
    }
    
    // 🔥 其他未登录路径，跳转到 Portal 的登录页（/dashboard/login）
    const portalLoginUrl = import.meta.env.DEV 
      ? `${import.meta.env.VITE_PORTAL_URL}/dashboard/login`
      : '/dashboard/login'
    
    console.log('🔄 未登录，跳转到Portal登录页:', portalLoginUrl)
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
const ApiKeyListPage = React.lazy(() => import('../../pages/system/api-keys/ApiKeyListPage'))
const ConfigListPage = React.lazy(() => import('../../pages/system/configs/ConfigListPage'))
// 设备管理页面
const DtuDevicePage = React.lazy(() => import('../../pages/iot/devices/dtu/DtuDeviceCardPage'))
const MqttDevicePage = React.lazy(() => import('../../pages/iot/devices/mqtt/MqttDevicePage'))
const ModbusDevicePage = React.lazy(() => import('../../pages/iot/devices/modbus/ModbusDevicePage'))
const PlcDevicePage = React.lazy(() => import('../../pages/iot/devices/plc/PlcDevicePage'))
const ProductListPage = React.lazy(() => import('../../pages/iot/products/ProductListPage'))
const GatewayListPage = React.lazy(() => import('../../pages/iot/gateways/GatewayListPage'))
const DtuGatewayPage = React.lazy(() => import('../../pages/iot/gateways/dtu/DtuGatewayPage'))
// 暂时隐藏其他网关类型
// const MqttGatewayPage = React.lazy(() => import('../../pages/iot/gateways/mqtt/MqttGatewayPage'))
// const ModbusGatewayPage = React.lazy(() => import('../../pages/iot/gateways/modbus/ModbusGatewayPage'))
// const PlcGatewayPage = React.lazy(() => import('../../pages/iot/gateways/plc/PlcGatewayPage'))
const DeviceGroupListPage = React.lazy(() => import('../../pages/iot/device-groups/DeviceGroupListPage'))
const DashboardCardPage = React.lazy(() => import('../../pages/iot/dashboards/DashboardCardPage'))
const ProtocolListPage = React.lazy(() => import('../../pages/iot/protocol/ProtocolListPage'))
const CollectTaskListPage = React.lazy(() => import('../../pages/iot/collect-task/CollectTaskListPage'))
const CollectDataPage = React.lazy(() => import('../../pages/iot/collect-data/CollectDataPage'))
const EventSourcePage = React.lazy(() => import('../../pages/alarm/event-source/EventSourcePage'))
const SceneLinkagePage = React.lazy(() => import('../../pages/alarm/scene-linkage/SceneLinkagePage'))
const AlarmRecordPage = React.lazy(() => import('../../pages/alarm/alarm-records/AlarmRecordPage'))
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
        {/* 主应用路由 */}
        {isAuthenticated ? (
          <Route path="/" element={<AdminMainLayout />}>
            <Route index element={<Navigate to="/iot/devices/dtu" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="system/users" element={<UserListPage />} />
            <Route path="system/roles" element={<RoleListPage />} />
            <Route path="system/orgs" element={<OrgListPage />} />
            <Route path="system/api-keys" element={<ApiKeyListPage />} />
            <Route path="system/configs" element={<ConfigListPage />} />
            {/* 设备管理子菜单 */}
            <Route path="iot/devices/dtu" element={<DtuDevicePage />} />
            <Route path="iot/devices/mqtt" element={<MqttDevicePage />} />
            <Route path="iot/devices/modbus" element={<ModbusDevicePage />} />
            <Route path="iot/devices/plc" element={<PlcDevicePage />} />
            {/* IoT管理 */}
            <Route path="iot/products" element={<ProductListPage />} />
            <Route path="iot/protocol" element={<ProtocolListPage />} />
            <Route path="iot/gateways" element={<GatewayListPage />} />
            <Route path="iot/gateways/dtu" element={<DtuGatewayPage />} />
            {/* 暂时隐藏其他网关类型路由 */}
            {/* <Route path="iot/gateways/mqtt" element={<MqttGatewayPage />} /> */}
            {/* <Route path="iot/gateways/modbus" element={<ModbusGatewayPage />} /> */}
            {/* <Route path="iot/gateways/plc" element={<PlcGatewayPage />} /> */}
            <Route path="iot/device-groups" element={<DeviceGroupListPage />} />
            <Route path="iot/dashboards" element={<DashboardCardPage />} />
            <Route path="iot/collect-task" element={<CollectTaskListPage />} />
            <Route path="iot/collect-data" element={<CollectDataPage />} />
            <Route path="iot/monitor" element={<RealtimeDataPage />} />
            <Route path="alarm/event-source" element={<EventSourcePage />} />
            <Route path="alarm/scene-linkage" element={<SceneLinkagePage />} />
            <Route path="alarm/records" element={<AlarmRecordPage />} />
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
