/**
 * 主布局组件
 * 设计模式：模板方法模式 - 定义布局结构，具体内容由子组件实现
 */

import React from 'react'
import { Layout, Menu, Button, Avatar, Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  UserOutlined,
  LogoutOutlined,
  TeamOutlined,
  ApiOutlined,
  SafetyOutlined,
  ApartmentOutlined,
  SettingOutlined,
  AppstoreOutlined,
  VideoCameraOutlined,
  EyeOutlined
} from '@ant-design/icons'
import { useAuthStore } from '../../../services/store/authStore'
import { useAppStore } from '../../../services/store/appStore'

const { Header, Sider, Content } = Layout

export const MainLayout: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  
  const { user, logout } = useAuthStore()
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore()

  // 菜单配置
  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      label: '仪表板',
      icon: <DashboardOutlined />
    },
    {
      key: '/system',
      label: '系统管理',
      icon: <TeamOutlined />,
      children: [
        {
          key: '/system/users',
          label: '用户管理',
          icon: <UserOutlined />
        },
        {
          key: '/system/roles',
          label: '角色管理',
          icon: <SafetyOutlined />
        },
        {
          key: '/system/orgs',
          label: '组织管理',
          icon: <ApartmentOutlined />
        },
        {
          key: '/system/configs',
          label: '系统配置',
          icon: <SettingOutlined />
        }
      ]
    },
    {
      key: '/iot',
      label: 'IoT管理',
      icon: <ApiOutlined />,
      children: [
        {
          key: '/iot/devices',
          label: '设备管理',
          icon: <ApiOutlined />
        },
        {
          key: '/iot/products',
          label: '产品管理',
          icon: <AppstoreOutlined />
        }
      ]
    },
    {
      key: '/video',
      label: 'GBS视频',
      icon: <VideoCameraOutlined />,
      children: [
        {
          key: '/video/monitor',
          label: '实时监控',
          icon: <EyeOutlined />
        },
        {
          key: '/video/cameras',
          label: '摄像头管理',
          icon: <VideoCameraOutlined />
        }
      ]
    }
  ]

  // 用户下拉菜单
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: '个人中心',
      icon: <UserOutlined />
    },
    { type: 'divider' },
    {
      key: 'logout',
      label: '退出登录',
      icon: <LogoutOutlined />,
      onClick: logout
    }
  ]

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 侧边栏 */}
      <Sider
        trigger={null}
        collapsible
        collapsed={sidebarCollapsed}
        width={256}
        style={{ background: '#fff' }}
      >
        {/* Logo区域 */}
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <h2 style={{ 
            margin: 0, 
            color: '#1890ff',
            fontSize: sidebarCollapsed ? 16 : 20 
          }}>
            {sidebarCollapsed ? 'W' : 'WOAT'}
          </h2>
        </div>

        {/* 菜单 */}
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ border: 'none' }}
        />
      </Sider>

      <Layout>
        {/* 头部 */}
        <Header style={{
          padding: '0 24px',
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Button
            type="text"
            icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            style={{ fontSize: 16, width: 64, height: 64 }}
          />

          <Dropdown
            menu={{ items: userMenuItems }}
            placement="bottomRight"
          >
            <div className="flex" style={{ 
              alignItems: 'center', 
              cursor: 'pointer',
              padding: '8px 12px',
              borderRadius: 6
            }}>
              <Avatar size="small" icon={<UserOutlined />} />
              <span style={{ marginLeft: 8 }}>
                {user?.name || user?.username || '用户'}
              </span>
            </div>
          </Dropdown>
        </Header>

        {/* 内容区域 */}
        <Content style={{
          background: '#f0f2f5',
          padding: 0,
          overflow: 'auto'
        }}>
          <div style={{ padding: 24 }}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
