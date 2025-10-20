import React from 'react'
import {
  DashboardOutlined,
  SettingOutlined,
  UserOutlined,
  TeamOutlined,
  ApartmentOutlined,
  ApiOutlined,
  AppstoreOutlined,
  MonitorOutlined,
  VideoCameraOutlined,
  BarChartOutlined,
  SafetyCertificateOutlined,
  ControlOutlined,
  DatabaseOutlined,
  CloudOutlined,
  FileTextOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  ProjectOutlined,
  ToolOutlined,
  ExperimentOutlined,
  RobotOutlined,
  CarOutlined,
  HomeOutlined,
  BuildOutlined,
  SolutionOutlined,
  InsuranceOutlined,
  BankOutlined,
  MoneyCollectOutlined,
} from '@ant-design/icons'
import type { Menu } from '../types'

// 图标名称到图标组件的映射
const iconMap: Record<string, React.ComponentType<any>> = {
  // 基础图标
  'dashboard': DashboardOutlined,
  'setting': SettingOutlined,
  'settings': SettingOutlined,
  'user': UserOutlined,
  'users': TeamOutlined,
  'team': TeamOutlined,
  'apartment': ApartmentOutlined,
  'organization': ApartmentOutlined,
  'org': ApartmentOutlined,
  'api': ApiOutlined,
  'appstore': AppstoreOutlined,
  'product': AppstoreOutlined,
  'products': AppstoreOutlined,
  'monitor': MonitorOutlined,
  'video': VideoCameraOutlined,
  'camera': VideoCameraOutlined,
  'bar-chart': BarChartOutlined,
  'chart': BarChartOutlined,
  'safety': SafetyCertificateOutlined,
  'role': SafetyCertificateOutlined,
  'permission': SafetyCertificateOutlined,

  // 系统管理
  'control': ControlOutlined,
  'database': DatabaseOutlined,
  'cloud': CloudOutlined,
  'file': FileTextOutlined,
  'file-text': FileTextOutlined,
  'document': FileTextOutlined,

  // 业务图标
  'shop': ShopOutlined,
  'shopping': ShoppingCartOutlined,
  'cart': ShoppingCartOutlined,
  'project': ProjectOutlined,
  'tool': ToolOutlined,
  'experiment': ExperimentOutlined,
  'robot': RobotOutlined,
  'car': CarOutlined,
  'home': HomeOutlined,
  'build': BuildOutlined,
  'solution': SolutionOutlined,
  'insurance': InsuranceOutlined,
  'bank': BankOutlined,
  'money': MoneyCollectOutlined,

  // 通用图标
  'menu': DashboardOutlined,
  'list': DashboardOutlined,
  'config': SettingOutlined,
  'admin': UserOutlined,
  'system': SettingOutlined,
}

// 解析菜单映射（参考 demo 项目）
export function resolveMenuMaps(menus: Menu[]) {
  const urlMenuMap: Record<string, Menu> = {}
  const idMenuMap: Record<string | number, Menu> = {}

  const doResolveMenuMaps = (menus: Menu[]) => {
    for (const menu of menus) {
      idMenuMap[menu.id] = menu
      if (menu.type === 'V' || menu.type === 'menu') { // 支持视图类型和菜单类型
        if (menu.url) {
          urlMenuMap[menu.url] = menu
        } else if (menu.path) {
          urlMenuMap[menu.path] = menu
        }
      }

      if (menu.children) {
        doResolveMenuMaps(menu.children)
      }
    }
  }

  doResolveMenuMaps(menus)
  return { urlMenuMap, idMenuMap }
}

// 解析面包屑路由（参考 demo 项目）
export function resolveBreadcrumbRoutes(
  menu: Menu,
  idMenuMaps: Record<string | number, Menu>,
  results: Menu[],
  index: number
): void {
  results[index] = menu
  const parentMenu = idMenuMaps[menu.pid || menu.parentId || '']
  if (parentMenu) {
    resolveBreadcrumbRoutes(parentMenu, idMenuMaps, results, index + 1)
  }
}

// 将菜单转换为路由菜单项格式
export function convertMenusToMenuItems(
  menus: Menu[],
  level: number = 0
): any[] {
  return menus
    .filter(menu => menu.status === 'enabled' && menu.visible !== false)
    .sort((a, b) => (a.sort || 0) - (b.sort || 0))
    .map(menu => {
      // 为顶级菜单（level === 0）使用 id 作为 key，确保与子菜单的父级引用一致
      // 为子菜单使用 url 或 path 作为 key
      const key = level === 0 ? menu.id.toString() : (menu.url || menu.path || menu.id.toString())

      const item: any = {
        key,
        label: menu.name,
        icon: getMenuIcon(menu.icon),
      }

      if (menu.children && menu.children.length > 0) {
        item.children = convertMenusToMenuItems(menu.children, level + 1)
      }

      return item
    })
}

// 获取菜单图标组件
export function getMenuIcon(iconName?: string) {
  if (!iconName) return undefined

  // 清理图标名称：移除空格、转换为小写、移除特殊字符
  const cleanName = iconName.toLowerCase().trim().replace(/[^a-z0-9-]/g, '')

  // 从图标映射中获取图标组件
  const IconComponent = iconMap[cleanName]
  if (IconComponent) {
    return React.createElement(IconComponent)
  }

  // 如果找不到对应的图标，返回一个占位符图标
  return React.createElement('span', {
    style: { fontSize: '14px', opacity: 0.6 }
  }, '●')
}

// 构建菜单树形结构
export function buildMenuTree(menus: Menu[]): Menu[] {
  const menuMap = new Map<string | number, Menu>()
  const roots: Menu[] = []

  // 先将所有菜单放入map中
  menus.forEach(menu => {
    menuMap.set(menu.id, { ...menu, children: [] })
  })

  // 构建树形结构
  menus.forEach(menu => {
    const currentMenu = menuMap.get(menu.id)!
    const parentId = menu.pid || menu.parentId

    if (parentId) {
      const parent = menuMap.get(parentId)
      if (parent) {
        parent.children = parent.children || []
        parent.children.push(currentMenu)
      }
    } else {
      roots.push(currentMenu)
    }
  })

  return roots
}
