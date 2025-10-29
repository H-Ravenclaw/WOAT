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
import { filterMenusByPermission } from '@/config/menuMapping'
// import { useMenus } from '@shared/hooks/useMenus' // 注释掉，不再使用动态菜单

const { Header, Sider, Content } = Layout

import { menuItems as allMenuItems, routeMap, breadcrumbMap } from './menuConfig'

export const AdminMainLayout: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [currentTime, setCurrentTime] = useState(new Date())
  const { user, logout: storeLogout, authMap } = useAuthStore()
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore()
  const [openKeys, setOpenKeys] = useState<string[]>([])
  const [filteredMenuItems, setFilteredMenuItems] = useState<any[]>(allMenuItems || [])

  // 注释掉动态菜单代码，保留以备将来使用
  // const { menuItems, handleMenuClick, breadcrumbRoutes, loading: menusLoading } = useMenus({
  //   autoFetch: true,
  //   onMenusLoaded: (menus: any[]) => {
  //     console.log('菜单加载完成:', menus)
  //   }
  // })

  // 根据用户权限过滤菜单
  useEffect(() => {
    console.log('🔑 authMap:', authMap)
    console.log('📋 allMenuItems:', allMenuItems)
    
    // 临时禁用权限过滤，显示所有菜单用于开发调试
    console.log('⚠️ 权限过滤已禁用，显示所有菜单')
    setFilteredMenuItems(allMenuItems || [])
    
    // 如果用户有 authMap，使用权限过滤菜单
    // if (authMap && Object.keys(authMap).length > 0) {
    //   const filtered = filterMenusByPermission(allMenuItems || [], authMap)
    //   console.log('✅ 过滤后的菜单:', filtered)
    //   setFilteredMenuItems(filtered)
    // } else {
    //   // 如果没有 authMap，显示所有菜单（向后兼容）
    //   console.log('⚠️ 没有 authMap，显示所有菜单')
    //   setFilteredMenuItems(allMenuItems || [])
    // }
  }, [authMap, allMenuItems])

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

    // 处理设备管理子菜单（特殊处理）
    if (path.startsWith('/iot/devices/')) {
      const deviceType = path.split('/')[3] // 获取 direct/dtu/plc/mqtt/modbus
      return [`devices-${deviceType}`]
    }

    // 处理网关管理子菜单（特殊处理）
    if (path.startsWith('/iot/gateways/')) {
      const gatewayType = path.split('/')[3] // 获取 dtu/mqtt/modbus/plc
      return [`gateways-${gatewayType}`]
    }

    // 处理其他子菜单
    if (path.startsWith('/system/')) {
      const subPath = path.split('/')[2]
      return [subPath]
    }
    if (path.startsWith('/iot/')) {
      const subPath = path.split('/')[2]
      return [subPath]
    }
    if (path.startsWith('/alarm/')) {
      const subPath = path.split('/')[2]
      return [`alarm-${subPath}`]
    }
    if (path.startsWith('/delivery/')) {
      const subPath = path.split('/')[2]
      return [`${subPath}`]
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
    if (path.startsWith('/iot/devices/')) {
      // 设备管理是 iot 下的子菜单，需要同时展开 iot 和 devices
      setOpenKeys(['iot', 'devices'])
    } else if (path.startsWith('/iot/gateways/')) {
      // 网关管理是 iot 下的子菜单，需要同时展开 iot 和 gateways
      setOpenKeys(['iot', 'gateways'])
    } else if (path.startsWith('/system/')) {
      setOpenKeys(['system'])
    } else if (path.startsWith('/iot/')) {
      setOpenKeys(['iot'])
    } else if (path.startsWith('/alarm/')) {
      setOpenKeys(['alarm'])
    } else if (path.startsWith('/video/')) {
      setOpenKeys(['video'])
    } else {
      setOpenKeys([])
    }
  }, [location.pathname])

  // 处理菜单展开/收起（支持多级子菜单）
  const handleOpenChange = (keys: string[]) => {
    // 当侧边栏折叠时，不更新openKeys
    if (sidebarCollapsed) {
      setOpenKeys([])
      return
    }

    // 顶级菜单键列表
    const rootSubmenuKeys = ['iot', 'alarm', 'system', 'video']
    
    // 找到最新打开的菜单
    const latestOpenKey = keys.find(key => !openKeys.includes(key))
    
    if (latestOpenKey && rootSubmenuKeys.includes(latestOpenKey)) {
      // 如果打开的是顶级菜单，只保留这一个展开
      setOpenKeys([latestOpenKey])
    } else {
      // 支持多级子菜单，保留父级菜单的展开状态
      // 例如：打开 gateways 时，保留 iot 的展开状态
      const parentKeys = keys.filter(key => rootSubmenuKeys.includes(key))
      const childKeys = keys.filter(key => !rootSubmenuKeys.includes(key))
      
      // 只保留一个顶级菜单展开，但保留其所有子菜单
      if (parentKeys.length > 0) {
        setOpenKeys([...parentKeys.slice(-1), ...childKeys])
      } else {
        setOpenKeys(keys)
      }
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
    // 只有叶子菜单项才跳转，顶级菜单项和二级父菜单只负责展开/收起
    const topLevelKeys = ['iot', 'alarm', 'system', 'video']
    const secondLevelParentKeys = ['gateways', 'devices'] // iot 下的父级菜单
    if (topLevelKeys.includes(key) || secondLevelParentKeys.includes(key)) {
      return // 顶级菜单和二级父菜单不跳转，只展开/收起
    }

    const path = routeMap[key]
    if (path) {
      navigate(path)
    }
  }

  // 处理退出登录
  const handleLogout = async () => {
    try {
      // 1. 清理本地状态
      storeLogout()
      
      // 2. 跳转到 Portal 登录页
      const portalLoginUrl = import.meta.env.DEV 
        ? `${import.meta.env.VITE_PORTAL_URL}/login`
        : '/login'
      
      console.log('🚪 退出登录，跳转到:', portalLoginUrl)
      window.location.href = portalLoginUrl
    } catch (error) {
      console.error('❌ 退出登录失败:', error)
      window.location.href = '/login'
    }
  }

  // 用户菜单
  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人信息',
      onClick: () => navigate('/account/profile')
    },
    {
      key: 'password',
      icon: <SettingOutlined />,
      label: '修改密码',
      onClick: () => navigate('/account/password')
    },
    {
      type: 'divider' as const
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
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
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0
        }}
      >
        {/* Logo区域 */}
        <div className="sidebar-logo">
          <div className="logo-container">
            <div className="logo-icon">
              {/* <SkinOutlined /> */}
            <svg viewBox="0 0 1151 1024">
              <path d="M298.027398 553.767688a21.287671 21.287671 0 0 0 21.287671-16.391507c2.554521-10.430959 61.734247-255.452055 292.279727-215.856986a21.287671 21.287671 0 0 0 7.237808-42.575343c-270.140549-45.768493-340.60274 245.233973-340.60274 248.214247a21.287671 21.287671 0 0 0 15.965753 25.119452 16.604384 16.604384 0 0 0 3.831781 1.490137zM780.193152 162.713167a468.328768 468.328768 0 0 1-489.616439 769.97507 457.472056 457.472056 0 1 0 489.616439-769.97507z" fill="#64d408"></path>
              <path d="M772.955344 905.227141l-16.391507 10.005206a26.609589 26.609589 0 0 0-12.559726 16.81726 27.461096 27.461096 0 0 0 2.554521 21.287671 27.035343 27.035343 0 0 0 37.253424 10.218082l18.307398-11.282465a27.248219 27.248219 0 0 0 11.921096-17.455891 27.248219 27.248219 0 0 0-41.085206-29.164109z m137.94411-800.41644a50.877534 50.877534 0 0 0 50.238904-51.303288 50.238904 50.238904 0 1 0-100.264931 0 50.877534 50.877534 0 0 0 50.026027 51.303288z m237.357535 231.82274c-10.856712-57.689589-73.655343-76.635617-172.855891-65.140274a26.822466 26.822466 0 0 0-22.564932 31.292877 27.461096 27.461096 0 0 0 31.08 23.203562c92.175617-14.90137 106.438356 3.193151 113.250412 22.990685S1066.086578 413.481935 1000.52055 470.320017A452.363015 452.363015 0 0 0 553.479453 108.429605 455.130412 455.130412 0 0 0 109.205754 573.352346a460.45233 460.45233 0 0 0 107.715616 289.725206c-81.106028 21.287671-142.840274 30.228493-159.231781 12.985479s-12.346849-42.575343 61.734247-100.264931a28.312603 28.312603 0 0 0 5.109041-38.743562 26.609589 26.609589 0 0 0-38.104932-5.321918C10.430959 797.724401-14.90137 844.983031 8.302192 898.627963c0 0 25.970959 69.397808 252.471781 9.366575a443.422193 443.422193 0 0 0 461.516713 85.150685 27.886849 27.886849 0 0 0 15.752877-35.763287 27.248219 27.248219 0 0 0-35.550411-15.965754 368.915343 368.915343 0 0 1-50.026027 15.752877 381.900823 381.900823 0 0 1-86.427946 11.282466 389.351508 389.351508 0 0 1-241.827945-79.190137 2648.186307 2648.186307 0 0 0 314.418904-127.726028 3022.849322 3022.849322 0 0 0 316.547672-189.034521 404.465754 404.465754 0 0 1-119.636712 282.061644 28.738356 28.738356 0 0 0-8.302192 19.371781 28.312603 28.312603 0 0 0 7.876438 19.797535 26.822466 26.822466 0 0 0 38.317809 0 460.45233 460.45233 0 0 0 136.666849-336.13233c0-8.515069-1.064384-16.604384-1.703014-24.693699 115.592055-89.833973 148.162192-152.419726 139.860001-196.272329zM610.743289 714.489606a3022.849322 3022.849322 0 0 1-335.280823 131.344932 404.465754 404.465754 0 0 1-111.760274-273.546576A399.995343 399.995343 0 0 1 553.479453 162.713167a398.079453 398.079453 0 0 1 397.866576 345.498905 1917.380552 1917.380552 0 0 1-340.60274 206.277534z m-55.986575-469.606028h-21.287672a31.505753 31.505753 0 0 0-21.287671 9.579452 31.931507 31.931507 0 0 0-8.515069 21.287671 31.08 31.08 0 0 0 30.654247 32.783014h24.480822a30.015617 30.015617 0 0 0 21.287671-10.430959 31.71863 31.71863 0 0 0-25.119452-52.580548z m-106.438357 17.243014a311.012877 311.012877 0 0 0-208.619178 238.209041 31.292877 31.292877 0 0 0 24.480822 36.827672A30.867123 30.867123 0 0 0 299.730412 512.895359a248.640001 248.640001 0 0 1 166.469589-191.589041 31.71863 31.71863 0 0 0 21.287671-39.595069 30.654247 30.654247 0 0 0-40.446575-19.584657z" fill="#ffffff"></path>
            </svg>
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
          items={filteredMenuItems}
        />
      </Sider>

      {/* 主内容区 */}
      <Layout 
        className="tech-main-content"
        style={{
          marginLeft: sidebarCollapsed ? 80 : 280
        }}
      >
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
