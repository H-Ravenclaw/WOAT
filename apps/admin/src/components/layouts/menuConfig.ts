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
  BellOutlined,
  WarningOutlined,
  FileTextOutlined,
  MailOutlined,
  HistoryOutlined,
  MessageOutlined,
  SendOutlined,
  AlertOutlined,
  UnorderedListOutlined,
  ClusterOutlined,
  FolderOutlined,
  ClockCircleOutlined,
  DatabaseOutlined,
  DesktopOutlined,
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
    key: 'products', 
    icon: React.createElement(AppstoreOutlined), 
    label: '产品管理' 
  },
  { 
    key: 'gateways', 
    icon: React.createElement(ClusterOutlined), 
    label: '网关管理',
    children: [
      { key: 'gateways-dtu', icon: React.createElement(ApiOutlined), label: 'DTU网关' },
      // 暂时隐藏其他网关类型
      // { key: 'gateways-mqtt', icon: React.createElement(SendOutlined), label: 'MQTT客户端' },
      // { key: 'gateways-modbus', icon: React.createElement(DatabaseOutlined), label: 'Modbus网关' },
      // { key: 'gateways-plc', icon: React.createElement(ClusterOutlined), label: 'PLC设备' },
    ]
  },
  { 
    key: 'device-groups', 
    icon: React.createElement(FolderOutlined), 
    label: '设备分组' 
  },
  // { key: 'protocol', icon: React.createElement(ApiOutlined), label: '协议管理' },
  {
    key: 'devices',
    icon: React.createElement(MonitorOutlined),
    label: '设备管理',
    children: [
      { key: 'devices-dtu', icon: React.createElement(ApiOutlined), label: 'DTU网关设备' },
      // 暂时隐藏其他设备类型
      // { key: 'devices-mqtt', icon: React.createElement(ApiOutlined), label: 'MQTT网关设备' },
      // { key: 'devices-modbus', icon: React.createElement(ApiOutlined), label: 'Modbus网关设备' },
      // { key: 'devices-plc', icon: React.createElement(ApiOutlined), label: 'PLC网关设备' }
    ]
  },
  // { key: 'collect-task', icon: React.createElement(ClockCircleOutlined), label: '采集任务' },
  // { key: 'collect-data', icon: React.createElement(DatabaseOutlined), label: '采集数据' },
  // { key: 'monitor', icon: React.createElement(BarChartOutlined), label: '实时监控' }
  {
    key: 'dashboards',
    icon: React.createElement(DesktopOutlined),
    label: '大屏管理'
  },
  {
    key: 'alarm',
    icon: React.createElement(AlertOutlined),
    label: '告警管理',
    children: [
      { key: 'alarm-event-source', icon: React.createElement(WarningOutlined), label: '事件源' },
      { key: 'alarm-scene-linkage', icon: React.createElement(UnorderedListOutlined), label: '场景联动' },
      { key: 'alarm-records', icon: React.createElement(HistoryOutlined), label: '告警记录' }
    ]
  },
  // {
  //   key: 'delivery',
  //   icon: React.createElement(SendOutlined),
  //   label: '告警送达',
  //   children: [
  //     { key: 'message-config', icon: React.createElement(MessageOutlined), label: '消息配置' },
  //     { key: 'delivery-target', icon: React.createElement(MailOutlined), label: '送达目标' },
  //     { key: 'delivery-record', icon: React.createElement(HistoryOutlined), label: '送达记录' }
  //   ]
  // },
  {
    key: 'system',
    icon: React.createElement(SettingOutlined),
    label: '系统管理',
    children: [
      { key: 'users', icon: React.createElement(UserOutlined), label: '用户管理' },
      { key: 'roles', icon: React.createElement(SafetyCertificateOutlined), label: '角色管理' },
      { key: 'orgs', icon: React.createElement(ApartmentOutlined), label: '机构管理' },
      { key: 'api-keys', icon: React.createElement(ApiOutlined), label: '密钥管理' },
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
  // 设备管理子菜单
  'devices-direct': '/iot/devices/direct',
  'devices-dtu': '/iot/devices/dtu',
  'devices-plc': '/iot/devices/plc',
  'devices-mqtt': '/iot/devices/mqtt',
  'devices-modbus': '/iot/devices/modbus',
  // IoT管理
  products: '/iot/products',
  protocol: '/iot/protocol',
  gateways: '/iot/gateways',
  'gateways-dtu': '/iot/gateways/dtu',
  'gateways-mqtt': '/iot/gateways/mqtt',
  'gateways-modbus': '/iot/gateways/modbus',
  'gateways-plc': '/iot/gateways/plc',
  'device-groups': '/iot/device-groups',
  dashboards: '/iot/dashboards',
  'collect-task': '/iot/collect-task',
  'collect-data': '/iot/collect-data',
  monitor: '/iot/monitor',
  'message-config': '/delivery/message-config',
  'delivery-target': '/delivery/target',
  'delivery-record': '/delivery/record',
  'alarm-event-source': '/alarm/event-source',
  'alarm-scene-linkage': '/alarm/scene-linkage',
  'alarm-records': '/alarm/records',
  'video-monitor': '/video/monitor',
  cameras: '/video/cameras',
  'api-keys': '/system/api-keys'
}

// 面包屑映射配置
export const breadcrumbMap: Record<string, string[]> = {
  '/dashboard': ['仪表板'],
  '/system/users': ['系统管理', '用户管理'],
  '/system/roles': ['系统管理', '角色管理'],
  '/system/orgs': ['系统管理', '机构管理'],
  '/system/api-keys': ['系统管理', '密钥管理'],
  '/system/configs': ['系统管理', '系统配置'],
  // 设备管理子菜单
  '/iot/devices/direct': ['设备管理', '直连设备'],
  '/iot/devices/dtu': ['设备管理', 'DTU网关设备'],
  '/iot/devices/plc': ['设备管理', 'PLC网关设备'],
  '/iot/devices/mqtt': ['设备管理', 'MQTT网关设备'],
  '/iot/devices/modbus': ['设备管理', 'Modbus网关设备'],
  // IoT管理 - 已提升为顶级菜单
  '/iot/products': ['产品管理'],
  '/iot/protocol': ['协议管理'],
  '/iot/gateways': ['网关管理'],
  '/iot/gateways/dtu': ['网关管理', 'DTU网关'],
  '/iot/gateways/mqtt': ['网关管理', 'MQTT客户端'],
  '/iot/gateways/modbus': ['网关管理', 'Modbus网关'],
  '/iot/gateways/plc': ['网关管理', 'PLC设备'],
  '/iot/device-groups': ['设备分组'],
  '/iot/dashboards': ['大屏管理'],
  '/iot/collect-task': ['采集任务'],
  '/iot/collect-data': ['采集数据'],
  '/iot/monitor': ['实时监控'],
  '/delivery/message-config': ['告警送达', '消息配置'],
  '/delivery/target': ['告警送达', '送达目标'],
  '/delivery/record': ['告警送达', '送达记录'],
  '/alarm/event-source': ['告警管理', '事件源'],
  '/alarm/scene-linkage': ['告警管理', '场景联动'],
  '/alarm/records': ['告警管理', '告警记录'],
  '/video/monitor': ['视频管理', '视频监控'],
  '/video/cameras': ['视频管理', '摄像头管理']
}
