/**
 * 菜单配置文件
 * Admin 应用的硬编码菜单配置
 */

import React from 'react'
import {
  DashboardOutlined,
  SettingOutlined,
  UserOutlined,
  SafetyCertificateOutlined,
  ApartmentOutlined,
  ApiOutlined,
  MonitorOutlined,
  AppstoreOutlined,
  VideoCameraOutlined,
  BarChartOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'

// 菜单项接口
export interface MenuItem {
  key: string
  icon: React.ReactNode
  label: string
  path?: string
  children?: MenuItem[]
  type?: 'group' | 'divider'
}

// 硬编码菜单配置
export const menuItems: MenuProps['items'] = [
  // {
  //   key: 'dashboard',
  //   icon: React.createElement(DashboardOutlined),
  //   label: '仪表板'
  // },
  {
    key: 'iot',
    icon: React.createElement(ApiOutlined),
    label: 'IoT管理',
    children: [
      { key: 'devices', icon: React.createElement(MonitorOutlined), label: '设备管理' },
      { key: 'products', icon: React.createElement(AppstoreOutlined), label: '产品管理' },
      // { key: 'monitor', icon: React.createElement(BarChartOutlined), label: '实时监控' }
    ]
  },
  {
    key: 'system',
    icon: React.createElement(SettingOutlined),
    label: '系统管理',
    children: [
      { key: 'users', icon: React.createElement(UserOutlined), label: '用户管理' },
      { key: 'roles', icon: React.createElement(SafetyCertificateOutlined), label: '角色管理' },
      { key: 'orgs', icon: React.createElement(ApartmentOutlined), label: '机构管理' },
      // { key: 'configs', icon: React.createElement(SettingOutlined), label: '系统配置' }
    ]
  },
  /*
  {
    key: 'video',
    icon: React.createElement(VideoCameraOutlined),
    label: '视频管理',
    children: [
      { key: 'video-monitor', icon: React.createElement(MonitorOutlined), label: '视频监控' },
      { key: 'cameras', icon: React.createElement(VideoCameraOutlined), label: '摄像头管理' }
    ]
  }
  */
]

// 路由映射配置
export const routeMap: Record<string, string> = {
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

// 面包屑映射配置
export const breadcrumbMap: Record<string, string[]> = {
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
