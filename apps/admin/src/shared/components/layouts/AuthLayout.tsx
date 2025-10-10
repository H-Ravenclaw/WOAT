/**
 * 认证布局组件
 */

import React from 'react'
import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'

export const AuthLayout: React.FC = () => {
  return (
    <Layout className="auth-layout">
      <div className="flex-center" style={{ 
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Outlet />
      </div>
    </Layout>
  )
}
