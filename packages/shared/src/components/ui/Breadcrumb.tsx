/**
 * 面包屑导航组件
 * 自动根据路由生成导航路径
 */

import React from 'react'
import { Breadcrumb as AntBreadcrumb } from 'antd'
import { HomeOutlined } from '@ant-design/icons'
import { useLocation, Link } from 'react-router-dom'

// ===================================
// 路由映射配置
// ===================================

const routeMap: Record<string, { name: string; parent?: string }> = {
  '/dashboard': { name: '仪表板' },
  
  // 系统管理模块
  '/system': { name: '系统管理' },
  '/system/users': { name: '用户管理', parent: '/system' },
  '/system/roles': { name: '角色管理', parent: '/system' },
  '/system/orgs': { name: '组织管理', parent: '/system' },
  '/system/configs': { name: '系统配置', parent: '/system' },
  
  // IoT管理模块
  '/iot': { name: 'IoT管理' },
  '/iot/devices': { name: '设备管理', parent: '/iot' },
  '/iot/products': { name: '产品管理', parent: '/iot' },
  '/iot/monitor': { name: '实时数据', parent: '/iot' },
  
  // 视频管理模块
  '/video': { name: 'GBS视频' },
  '/video/monitor': { name: '实时监控', parent: '/video' },
  '/video/cameras': { name: '摄像头管理', parent: '/video' },
}

// ===================================
// 组件Props
// ===================================

export interface BreadcrumbProps {
  className?: string
  style?: React.CSSProperties
}

// ===================================
// 组件实现
// ===================================

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ 
  className,
  style 
}) => {
  const location = useLocation()
  
  // 生成面包屑路径
  const generateBreadcrumbs = () => {
    const breadcrumbItems = [
      {
        title: (
          <Link to="/dashboard" className="breadcrumb-home">
            <HomeOutlined />
            <span>首页</span>
          </Link>
        )
      }
    ]
    
    // 如果当前就是首页，只显示首页
    if (location.pathname === '/dashboard' || location.pathname === '/') {
      return breadcrumbItems
    }
    
    // 根据当前路径构建完整层级
    const currentRoute = routeMap[location.pathname]
    if (!currentRoute) {
      // 如果路由映射中没有找到，使用默认逻辑
      const pathSnippets = location.pathname.split('/').filter(i => i)
      const extraBreadcrumbItems = pathSnippets.map((snippet, index) => {
        const url = `/${pathSnippets.slice(0, index + 1).join('/')}`
        const isLast = index === pathSnippets.length - 1
        const routeInfo = routeMap[url]
        const title = routeInfo ? routeInfo.name : snippet
        
        return {
          title: isLast ? (
            <span className="breadcrumb-current">{title}</span>
          ) : (
            <Link to={url} className="breadcrumb-link">
              {title}
            </Link>
          )
        }
      })
      return breadcrumbItems.concat(extraBreadcrumbItems)
    }
    
    // 构建完整层级路径
    const buildPath = (route: string): string[] => {
      const routeInfo = routeMap[route]
      if (!routeInfo) return [route]
      
      if (routeInfo.parent) {
        return [...buildPath(routeInfo.parent), route]
      }
      return [route]
    }
    
    const fullPath = buildPath(location.pathname)
    
    // 生成面包屑项目（排除首页，因为已经添加了）
    const extraBreadcrumbItems = fullPath.map((route, index) => {
      if (route === '/dashboard') return null // 跳过首页
      
      const isLast = index === fullPath.length - 1
      const routeInfo = routeMap[route]
      const title = routeInfo ? routeInfo.name : route
      
      return {
        title: isLast ? (
          <span className="breadcrumb-current">{title}</span>
        ) : (
          <Link to={route} className="breadcrumb-link">
            {title}
          </Link>
        )
      }
    }).filter(Boolean) // 移除null项
    
    return breadcrumbItems.concat(extraBreadcrumbItems)
  }
  
  const items = generateBreadcrumbs()
  
  return (
    <AntBreadcrumb
      className={`custom-breadcrumb ${className || ''}`}
      style={style}
      items={items}
    />
  )
}

export default Breadcrumb
