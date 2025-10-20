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
  Badge,
  Space,
  Tooltip
} from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  SkinOutlined,
  BellOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '@/services/store/authStore'
import { useAppStore } from '@/services/store/appStore'
// import { useMenus } from '@shared/hooks/useMenus' // 注释掉，不再使用动态菜单

const { Header, Sider, Content } = Layout

import { menuItems, routeMap, breadcrumbMap } from './menuConfig'

export const AdminMainLayout: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore()
  const [openKeys, setOpenKeys] = useState<string[]>([])

  // 注释掉动态菜单代码，保留以备将来使用
  // const { menuItems, handleMenuClick, breadcrumbRoutes, loading: menusLoading } = useMenus({
  //   autoFetch: true,
  //   onMenusLoaded: (menus: any[]) => {
  //     console.log('菜单加载完成:', menus)
  //   }
  // })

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
    // 当侧边栏折叠时，不更新openKeys
    if (!sidebarCollapsed) {
      setOpenKeys(keys)
    }
  }

  // 生成面包屑（使用配置文件中的面包屑映射）
  const getBreadcrumbItems = () => {
    const path = location.pathname
    const items = [{ title: '首页' }]

    const breadcrumbs = breadcrumbMap[path]
    if (breadcrumbs) {
      breadcrumbs.forEach(crumb => items.push({ title: crumb }))
    }

    return items
  }

  // 处理菜单点击（恢复硬编码版本）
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
