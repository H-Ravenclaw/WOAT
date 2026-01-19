/**
 * 系统管理相关API
 */

import { apiClient } from '../client'
import type { User, Role, Organization, Post, Menu, DictItem, PaginatedData, SearchParams } from '../../../types'

// ========================================
// 用户管理
// ========================================

export const userApi = {
  list: (params: SearchParams) => apiClient.get<PaginatedData<User>>('/core/admin/view', { params }),
  create: (data: Omit<User, 'id'>) => apiClient.post<User>('/core/admin/add', data),
  update: (data: Partial<User>) => apiClient.post<User>('/core/admin/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/core/admin/del', { id }),
  resetPassword: (id: string | number, password: string) => apiClient.post<void>('/core/admin/pwd', { id, password }),
  
  // 个人信息相关
  updateProfile: (data: Partial<User>) => apiClient.post<User>('/core/admin/modUserInfo', data),
  changePassword: (data: { id?: string | number; oldPwd: string; password: string }) => 
    apiClient.post<void>('/core/admin/updateCurrentPwd', data),
  getCurrentUser: () => apiClient.get<User>('/core/admin/detail')
}

// ========================================
// 角色管理
// ========================================

export const roleApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<Role>>('/core/role/view', { params }),
  getAll: () => apiClient.get<Role[]>('/core/role/list'),
  create: (data: Omit<Role, 'id'>) => {
    const payload: any = { ...data }
    if (payload.sort === undefined || payload.sort === null || payload.sort === '') {
      payload.sort = 10
    }
    return apiClient.post<Role>('/core/role/add', payload)
  },
  update: (data: Partial<Role>) => apiClient.post<Role>('/core/role/edit', data),
  delete: (ids: (string | number)[]) => apiClient.post<void>('/core/role/del', ids),
  assignPermissions: (id: string | number, menuIds: (string | number)[]) => 
    apiClient.post<void>('/core/role/perm', { id, menuIds }),
  menus: (params: { id: string | number }) => 
    apiClient.get<any>('/core/role/func', { params }),
}

// ========================================
// 组织管理
// ========================================

export const orgApi = {
  tree: () => apiClient.get<Organization[]>('/core/org/parent'),
  list: (params?: SearchParams) => apiClient.get<PaginatedData<Organization>>('/core/org/view', { params }),
  create: (data: Omit<Organization, 'id'>) => apiClient.post<Organization>('/core/org/add', data),
  update: (data: Partial<Organization>) => apiClient.post<Organization>('/core/org/edit', data),
  delete: (ids: (string | number)[]) => apiClient.post<void>('/core/org/del', ids)
}

// ========================================
// 岗位管理
// ========================================

export const postApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<Post>>('/core/post/view', { params }),
  getAll: () => apiClient.get<Post[]>('/core/post/list'),
  create: (data: Omit<Post, 'id'>) => apiClient.post<Post>('/core/post/add', data),
  update: (data: Partial<Post>) => apiClient.post<Post>('/core/post/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/core/post/del', { id })
}

// ========================================
// 菜单管理
// ========================================

export const menuApi = {
  tree: () => apiClient.get<Menu[]>('/core/menu/tree'),
  list: (params?: SearchParams) => apiClient.get<PaginatedData<Menu>>('/core/menu/view', { params }),
  create: (data: Omit<Menu, 'id'>) => apiClient.post<Menu>('/core/menu/add', data),
  update: (data: Partial<Menu>) => apiClient.post<Menu>('/core/menu/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/core/menu/del', { id })
}

// ========================================
// 字典管理
// ========================================

export const dictApi = {
  // 字典类型
  listTypes: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/core/dict/view', { params }),
  createType: (data: any) => apiClient.post<any>('/core/dict/add', data),
  updateType: (data: any) => apiClient.post<any>('/core/dict/edit', data),
  deleteType: (id: string | number) => apiClient.post<void>('/core/dict/del', { id }),
  
  // 字典数据
  listData: (type: string) => apiClient.get<DictItem[]>('/core/dictData/listByType', { params: { type } }),
  createData: (data: DictItem) => apiClient.post<DictItem>('/core/dictData/add', data),
  updateData: (data: DictItem) => apiClient.post<DictItem>('/core/dictData/edit', data),
  deleteData: (id: string | number) => apiClient.post<void>('/core/dictData/del', { id })
}

// ========================================
// 系统配置
// ========================================

export const configApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/core/config/view', { params }),
  get: (key: string) => apiClient.get<any>('/core/config/get', { params: { key } }),
  create: (data: any) => apiClient.post<any>('/core/config/add', data),
  update: (data: any) => apiClient.post<any>('/core/config/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/core/config/del', { id })
}

// ========================================
// 操作日志
// ========================================

export const logApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/core/log/view', { params }),
  delete: (id: string | number) => apiClient.post<void>('/core/log/del', { id }),
  clear: () => apiClient.post<void>('/core/log/clear')
}

// ========================================
// 第三方密钥管理（预留 API 封装）
// ========================================

export const thirdPartyKeyApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/third-party/view', { params }),
  create: (data: any) => apiClient.post<any>('/third-party/create', data),
  update: (data: any) => apiClient.post<any>('/third-party/update', data),
  delete: (ids: (string | number)[]) => apiClient.post<void>('/third-party/del', ids)
}
