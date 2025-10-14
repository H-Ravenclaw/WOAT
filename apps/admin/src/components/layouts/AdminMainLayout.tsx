/**
 * Admin主布局包装器
 * 连接shared的MainLayout与admin的状态管理
 */

import React from 'react'
// import { MainLayout } from '@shared'
import { useAuthStore } from '@/services/store/authStore'
import { useAppStore } from '@/services/store/appStore'

export const AdminMainLayout: React.FC = () => {
  const { user, logout } = useAuthStore()
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore()

  return (
    <div>
      AdminMainLayout
      {/*
      <MainLayout
        user={user || undefined}
        sidebarCollapsed={sidebarCollapsed}
        onSidebarToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onLogout={logout}
      />
      */}
    </div>
  )
}

export default AdminMainLayout
