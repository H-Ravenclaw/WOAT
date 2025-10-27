/**
 * 模拟数据
 * 提供测试用的假数据
 */

import type { User, Role, Menu, DictItem, ApiResponse, PaginatedData } from '../../types'

// ========================================
// 用户相关
// ========================================

export const mockUser: User = {
  id: 1,
  account: 'admin',
  name: '管理员',
  email: 'admin@example.com',
  phone: '13800138000',
  avatar: 'https://example.com/avatar.jpg',
  status: 1,
  roleIds: [1],
  roles: ['admin'],
  orgId: 1,
  orgName: '总公司',
  postId: 1,
  postName: '总经理',
  createTime: '2024-01-01 00:00:00',
  updateTime: '2024-01-01 00:00:00',
}

export const mockUsers: User[] = [
  mockUser,
  {
    id: 2,
    account: 'user1',
    name: '测试用户1',
    email: 'user1@example.com',
    phone: '13800138001',
    status: 1,
    roleIds: [2],
    roles: ['user'],
    orgId: 1,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
  },
  {
    id: 3,
    account: 'user2',
    name: '测试用户2',
    email: 'user2@example.com',
    phone: '13800138002',
    status: 0,
    roleIds: [2],
    roles: ['user'],
    orgId: 2,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
  },
]

// ========================================
// 角色相关
// ========================================

export const mockRole: Role = {
  id: 1,
  name: '管理员',
  code: 'admin',
  status: 1,
  remark: '系统管理员',
  menuIds: [1, 2, 3],
  createTime: '2024-01-01 00:00:00',
  updateTime: '2024-01-01 00:00:00',
}

export const mockRoles: Role[] = [
  mockRole,
  {
    id: 2,
    name: '普通用户',
    code: 'user',
    status: 1,
    remark: '普通用户',
    menuIds: [1, 2],
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
  },
]

// ========================================
// 菜单相关
// ========================================

export const mockMenu: Menu = {
  id: 1,
  parentId: 0,
  name: '系统管理',
  code: 'system',
  path: '/system',
  icon: 'SettingOutlined',
  type: 1,
  sort: 1,
  status: 1,
  visible: true,
  createTime: '2024-01-01 00:00:00',
  updateTime: '2024-01-01 00:00:00',
}

export const mockMenus: Menu[] = [
  mockMenu,
  {
    id: 2,
    parentId: 1,
    name: '用户管理',
    code: 'system:user',
    path: '/system/users',
    type: 1,
    sort: 1,
    status: 1,
    visible: true,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
  },
  {
    id: 3,
    parentId: 2,
    name: '新增用户',
    code: 'system:user:create',
    type: 2,
    sort: 1,
    status: 1,
    visible: true,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
  },
]

// ========================================
// 字典相关
// ========================================

export const mockDictItem: DictItem = {
  id: 1,
  type: 'sys_status',
  label: '正常',
  value: '1',
  sort: 1,
  status: 1,
  remark: '正常状态',
  createTime: '2024-01-01 00:00:00',
}

export const mockDictItems: DictItem[] = [
  mockDictItem,
  {
    id: 2,
    type: 'sys_status',
    label: '禁用',
    value: '0',
    sort: 2,
    status: 1,
    remark: '禁用状态',
    createTime: '2024-01-01 00:00:00',
  },
]

// ========================================
// API 响应相关
// ========================================

/**
 * 创建成功响应
 */
export function createSuccessResponse<T>(data: T): ApiResponse<T> {
  return {
    code: 200,
    message: '操作成功',
    data,
    success: true,
  }
}

/**
 * 创建失败响应
 */
export function createErrorResponse(message = '操作失败', code = 500): ApiResponse<null> {
  return {
    code,
    message,
    data: null,
    success: false,
  }
}

/**
 * 创建分页响应
 */
export function createPaginatedResponse<T>(
  records: T[],
  current = 1,
  size = 10,
  total?: number
): ApiResponse<PaginatedData<T>> {
  return createSuccessResponse({
    records,
    current,
    size,
    total: total ?? records.length,
    pages: Math.ceil((total ?? records.length) / size),
  })
}

// ========================================
// 设备相关（IoT）
// ========================================

export const mockDevice = {
  id: 1,
  uid: 'device001',
  name: '测试设备',
  productId: 1,
  productName: '测试产品',
  status: 1,
  online: true,
  createTime: '2024-01-01 00:00:00',
  updateTime: '2024-01-01 00:00:00',
}

export const mockDevices = [
  mockDevice,
  {
    id: 2,
    uid: 'device002',
    name: '测试设备2',
    productId: 1,
    productName: '测试产品',
    status: 1,
    online: false,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
  },
]

// ========================================
// 权限相关
// ========================================

export const mockPermissions = [
  'system:user:view',
  'system:user:create',
  'system:user:edit',
  'system:user:delete',
  'system:role:view',
  'system:role:create',
]

// ========================================
// 导出所有 Mock 数据
// ========================================

export const mockData = {
  user: mockUser,
  users: mockUsers,
  role: mockRole,
  roles: mockRoles,
  menu: mockMenu,
  menus: mockMenus,
  dictItem: mockDictItem,
  dictItems: mockDictItems,
  device: mockDevice,
  devices: mockDevices,
  permissions: mockPermissions,
}

