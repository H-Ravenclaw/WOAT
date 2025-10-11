/**
 * 主布局组件
 * 设计模式：模板方法模式 - 定义布局结构，通过props接收状态
 */

import React from 'react'
import { Layout, Menu, Button, Avatar, Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Breadcrumb } from '../ui/Breadcrumb'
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

const { Header, Sider, Content } = Layout

// ===================================
// Props接口定义
// ===================================

export interface MainLayoutProps {
  user?: {
    id: string
    username: string
    name: string
    avatar?: string
  }
  sidebarCollapsed?: boolean
  onSidebarToggle?: () => void
  onLogout?: () => void
  menuItems?: MenuProps['items']
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  user,
  sidebarCollapsed = false,
  onSidebarToggle,
  onLogout,
  menuItems
}) => {
  const navigate = useNavigate()
  const location = useLocation()

  // 默认菜单配置（如果没有通过props传入）
  const defaultMenuItems: MenuProps['items'] = [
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

  // 使用传入的菜单或默认菜单
  const finalMenuItems = menuItems || defaultMenuItems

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
      onClick: onLogout
    }
  ]

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
  }

  return (
    <Layout className="main-layout">
      {/* 侧边栏 */}
      <Sider
        className="main-sidebar"
        trigger={null}
        collapsible
        collapsed={sidebarCollapsed}
        width={256}
      >
        {/* Logo区域 */}
        <div className="sidebar-logo">
          <h2 className={`logo-text ${sidebarCollapsed ? 'collapsed' : ''}`}>
            {sidebarCollapsed ? 'W' : 'WOAT'}
          </h2>
        </div>

        {/* 菜单 */}
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={finalMenuItems}
          onClick={handleMenuClick}
          className="sidebar-menu"
          inlineCollapsed={sidebarCollapsed}
        />
        
        {/* 侧边栏装饰光效 */}
        <div className="sidebar-glow"></div>
      </Sider>

      <Layout className="main-content-wrapper">
        {/* 头部 */}
        <Header className="main-header">
          <div className="header-left">
            <Button
              className="header-trigger"
              type="text"
              icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={onSidebarToggle}
            />
            
            <Breadcrumb className="header-breadcrumb" />
          </div>

          <Dropdown
            menu={{ items: userMenuItems }}
            placement="bottomRight"
            overlayClassName="user-dropdown"
          >
            <div className="header-user">
              <Avatar 
                className="user-avatar"
                size="small" 
                icon={<UserOutlined />}
                src={user?.avatar}
              />
              <span className="user-name">
                {user?.name || user?.username || '用户'}
              </span>
            </div>
          </Dropdown>
        </Header>

        {/* 内容区域 */}
        <Content className="main-content">
          <div className="content-container page-transition">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
