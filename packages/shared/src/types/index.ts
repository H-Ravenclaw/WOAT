/**
 * 类型定义系统 - 提供完整的类型支持
 */

// 基础类型
export * from './base'
// API类型（包含LoginCredentials, LoginResponse, TokenResponse）
export * from './api'
// 组件类型
export * from './components'
// CRUD类型
export * from './crud'
// 表单类型
export * from './form'
// 表格类型
export * from './table'
// 权限类型（包含User, Role, Menu, Organization, Post, PermissionCheck等）
export * from './permission'

// 别名导出，兼容旧代码
export type { DeviceData as Device } from '../services/api/modules/iot'
export type RealtimeData = Record<string, any>

