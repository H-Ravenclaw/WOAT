/**
 * Admin主布局组件
 * 现代科技感设计，包含高级动画和视觉效果
 */

import React, { useState, useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { 
  Layout, 
  Menu, 
  Avatar, 
  Dropdown, 
  Button, 
  Breadcrumb, 
  Input, 
  Badge, 
  Space,
  Tooltip
} from 'antd'
import type { MenuProps } from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  UserOutlined,
  TeamOutlined,
  ApartmentOutlined,
  SettingOutlined,
  ApiOutlined,
  AppstoreOutlined,
  MonitorOutlined,
  VideoCameraOutlined,
  SearchOutlined,
  BellOutlined,
  LogoutOutlined,
  SkinOutlined,
  SafetyCertificateOutlined,
  BarChartOutlined
} from '@ant-design/icons'
import { useAuthStore } from '@/services/store/authStore'
import { useAppStore } from '@/services/store/appStore'

const { Header, Sider, Content } = Layout
const { Search } = Input

interface MenuItem {
  key: string
  icon: React.ReactNode
  label: string
  path?: string
  children?: MenuItem[]
  type?: 'group' | 'divider'
}

const menuItems: MenuProps['items'] = [
  {
    key: 'dashboard',
    icon: <DashboardOutlined />,
    label: '仪表板'
  },
  {
    key: 'system',
    icon: <SettingOutlined />,
    label: '系统管理',
    children: [
      { key: 'users', icon: <UserOutlined />, label: '用户管理' },
      { key: 'roles', icon: <SafetyCertificateOutlined />, label: '角色管理' },
      { key: 'orgs', icon: <ApartmentOutlined />, label: '组织管理' },
      { key: 'configs', icon: <SettingOutlined />, label: '系统配置' }
    ]
  },
  {
    key: 'iot',
    icon: <ApiOutlined />,
    label: 'IoT管理',
    children: [
      { key: 'devices', icon: <MonitorOutlined />, label: '设备管理' },
      { key: 'products', icon: <AppstoreOutlined />, label: '产品管理' },
      { key: 'monitor', icon: <BarChartOutlined />, label: '实时监控' }
    ]
  },
  {
    key: 'video',
    icon: <VideoCameraOutlined />,
    label: '视频管理',
    children: [
      { key: 'video-monitor', icon: <MonitorOutlined />, label: '视频监控' },
      { key: 'cameras', icon: <VideoCameraOutlined />, label: '摄像头管理' }
    ]
  }
]

// 路由映射
const routeMap: Record<string, string> = {
  dashboard: '/dashboard',
  users: '/system/users',
  roles: '/system/roles',
  orgs: '/system/orgs',
  configs: '/system/configs',
  devices: '/iot/devices',
  products: '/iot/products',
  monitor: '/iot/monitor',
  'video-monitor': '/video/monitor',
  cameras: '/video/cameras'
}

export const AdminMainLayout: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [openKeys, setOpenKeys] = useState<string[]>([])

  // 更新当前时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // 根据路径获取选中的菜单项
  const getSelectedKeys = () => {
    const path = location.pathname
    if (path === '/' || path === '/dashboard') return ['dashboard']
    
    // 处理子菜单
    if (path.startsWith('/system/')) {
      const subPath = path.split('/')[2]
      return [subPath]
    }
    if (path.startsWith('/iot/')) {
      const subPath = path.split('/')[2]
      return [subPath]
    }
    if (path.startsWith('/video/')) {
      const subPath = path.split('/')[2]
      if (subPath === 'monitor') return ['video-monitor']
      return [subPath]
    }
    
    return []
  }

  // 初始化openKeys - 根据当前路径设置
  useEffect(() => {
    const path = location.pathname
    if (path.startsWith('/system/')) setOpenKeys(['system'])
    else if (path.startsWith('/iot/')) setOpenKeys(['iot'])
    else if (path.startsWith('/video/')) setOpenKeys(['video'])
    else setOpenKeys([])
  }, [location.pathname])

  // 处理菜单展开/收起
  const handleOpenChange = (keys: string[]) => {
    setOpenKeys(keys)
  }

  // 生成面包屑
  const getBreadcrumbItems = () => {
    const path = location.pathname
    const items = [{ title: '首页' }]
    
    // 简化的面包屑生成逻辑，使用路由映射
    const breadcrumbMap: Record<string, string[]> = {
      '/dashboard': ['仪表板'],
      '/system/users': ['系统管理', '用户管理'],
      '/system/roles': ['系统管理', '角色管理'],
      '/system/orgs': ['系统管理', '组织管理'],
      '/system/configs': ['系统管理', '系统配置'],
      '/iot/devices': ['IoT管理', '设备管理'],
      '/iot/products': ['IoT管理', '产品管理'],
      '/iot/monitor': ['IoT管理', '实时监控'],
      '/video/monitor': ['视频管理', '视频监控'],
      '/video/cameras': ['视频管理', '摄像头管理']
    }
    
    const breadcrumbs = breadcrumbMap[path]
    if (breadcrumbs) {
      breadcrumbs.forEach(crumb => items.push({ title: crumb }))
    }
    
    return items
  }

  // 处理菜单点击
  const handleMenuClick = ({ key }: { key: string }) => {
    // 只有叶子菜单项才跳转，顶级菜单项只负责展开/收起
    const topLevelKeys = ['system', 'iot', 'video']
    if (topLevelKeys.includes(key)) {
      return // 顶级菜单不跳转，只展开/收起
    }
    
    const path = routeMap[key]
    if (path) {
      navigate(path)
    }
  }

  // 用户菜单
  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人信息'
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置'
    },
    {
      type: 'divider' as const
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: logout
    }
  ]

  return (
    <Layout className="admin-tech-layout">
      {/* 科技感粒子背景 */}
      <div className="tech-particles"></div>
      
      {/* 侧边栏 */}
      <Sider
        className="tech-sidebar"
        collapsed={sidebarCollapsed}
        width={280}
        collapsedWidth={80}
        theme="light"
      >
        {/* Logo区域 */}
        <div className="sidebar-logo">
          <div className="logo-container">
            <div className="logo-icon">
              <SkinOutlined />
            </div>
            {!sidebarCollapsed && (
              <div className="logo-text">
                <span className="logo-main">气象数据监测</span>
                <span className="logo-sub">云端平台</span>
              </div>
            )}
          </div>
        </div>

        {/* 菜单 */}
        <Menu
          className="tech-menu"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          openKeys={sidebarCollapsed ? [] : openKeys}
          onOpenChange={handleOpenChange}
          onClick={handleMenuClick}
          items={menuItems}
        />
      </Sider>

      {/* 主内容区 */}
      <Layout className="tech-main-content">
        {/* 头部 */}
        <Header className="tech-header">
          <div className="header-left">
            <Button
              type="text"
              icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="sidebar-trigger"
            />
            
            <Breadcrumb
              className="tech-breadcrumb"
              items={getBreadcrumbItems()}
            />
          </div>

          {/* <div className="header-center">
            <Search
              className="tech-search"
              placeholder="搜索功能、数据..."
              allowClear
              style={{ width: 320 }}
              size="large"
            />
          </div> */}

          <div className="header-right">
            <Space size="middle">
              {/* 时间显示 */}
              {/* <div className="current-time">
                {currentTime.toLocaleTimeString('zh-CN', {
                  hour12: false,
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </div> */}

              {/* 通知 */}
              <Tooltip title="通知" className="current-time">
                <Badge count={5} size="small">
                  <Button 
                    type="text" 
                    icon={<BellOutlined />} 
                    className="header-action-btn"
                  />
                </Badge>
              </Tooltip>

              {/* 用户信息 */}
              <Dropdown
                menu={{ items: userMenuItems }}
                placement="bottomRight"
                className="user-dropdown"
              >
                <div className="user-info">
                  <Avatar 
                    className="user-avatar" 
                    icon={<UserOutlined />}
                    size="large"
                  />
                  <span className="user-name">{user?.username || '管理员'}</span>
                </div>
              </Dropdown>
            </Space>
          </div>
        </Header>

        {/* 内容区域 */}
        <Content className="tech-content">
          <div className="content-wrapper">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default AdminMainLayout
