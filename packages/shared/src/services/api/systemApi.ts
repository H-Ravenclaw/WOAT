/**
 * 系统管理API服务
 * 对应Demo项目的 /core/* 接口
 */

import { apiClient } from './baseApi'
import type { ApiResponse, PaginatedData, PaginationParams } from '../../types'

// ===================================
// 类型定义
// ===================================

export interface User {
  id: string
  account: string      // 👈 用户名字段
  name: string         // 👈 昵称字段
  phone?: string       // 👈 电话号码
  avatar?: string
  status: 'enabled' | 'disabled'
  roleName?: string    // 👈 角色名称
  orgName?: string     // 👈 机构名称
  createTime?: string
  updateTime?: string
  
  // 👈 保留旧字段名以便兼容（可选）
  username?: string    // 兼容字段
  email?: string       // 兼容字段
  roleIds?: string[]   // 兼容字段
  roleNames?: string   // 兼容字段
  orgId?: string       // 兼容字段
}

export interface Role {
  id: string
  name: string
  code: string
  description?: string
  status: 'enabled' | 'disabled'
  sort?: number
  createTime?: string
}

export interface Organization {
  id: string
  name: string
  code: string
  parentId?: string
  parentName?: string
  leader?: string
  phone?: string
  status: 'enabled' | 'disabled'
  sort?: number
  children?: Organization[]
}

export interface SystemConfig {
  id: string
  name: string
  key: string
  value: string
  type: 'string' | 'number' | 'boolean' | 'json'
  category: string
  description?: string
}

// ===================================
// 系统管理API类
// ===================================

export class SystemApi {
  
  // ===================================
  // 用户管理 (/core/admin/*)
  // ===================================

  async getUsers(params?: PaginationParams & { 
    username?: string
    name?: string 
    status?: string 
  }): Promise<ApiResponse<PaginatedData<User>>> {
    return await apiClient.get('/core/admin/view', { params })
  }

  async getUserDetail(id: string): Promise<ApiResponse<User>> {
    return await apiClient.get(`/core/admin/detail/${id}`)
  }

  async createUser(data: Omit<User, 'id' | 'createTime' | 'updateTime'>): Promise<ApiResponse<User>> {
    return await apiClient.post('/core/admin/add', data)
  }

  async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    return await apiClient.post('/core/admin/edit', { ...data, id })
  }

  async deleteUser(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/core/admin/del', { id })
  }

  async batchDeleteUsers(ids: string[]): Promise<ApiResponse<void>> {
    return await apiClient.post('/core/admin/delBatch', { ids })
  }

  // ===================================
  // 角色管理 (/core/role/*)
  // ===================================

  async getRoles(params?: PaginationParams & { 
    name?: string 
    status?: string 
  }): Promise<ApiResponse<PaginatedData<Role>>> {
    return await apiClient.get('/core/role/view', { params })
  }

  async getRoleDetail(id: string): Promise<ApiResponse<Role>> {
    return await apiClient.get(`/core/role/detail/${id}`)
  }

  async createRole(data: Omit<Role, 'id' | 'createTime'>): Promise<ApiResponse<Role>> {
    return await apiClient.post('/core/role/add', data)
  }

  async updateRole(id: string, data: Partial<Role>): Promise<ApiResponse<Role>> {
    return await apiClient.post('/core/role/edit', { ...data, id })
  }

  async deleteRole(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/core/role/del', { id })
  }

  // ===================================
  // 组织管理 (/core/org/*)
  // ===================================

  async getOrganizations(params?: { 
    name?: string 
    status?: string 
  }): Promise<ApiResponse<Organization[]>> {
    return await apiClient.get('/core/org/view', { params })
  }

  async getOrgTree(): Promise<ApiResponse<Organization[]>> {
    return await apiClient.get('/core/org/tree')
  }

  async getOrgParents(): Promise<ApiResponse<Organization[]>> {
    return await apiClient.get('/core/org/parent')
  }

  async createOrganization(data: Omit<Organization, 'id' | 'children'>): Promise<ApiResponse<Organization>> {
    return await apiClient.post('/core/org/add', data)
  }

  async updateOrganization(id: string, data: Partial<Organization>): Promise<ApiResponse<Organization>> {
    return await apiClient.post('/core/org/edit', { ...data, id })
  }

  async deleteOrganization(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/core/org/del', { id })
  }

  // ===================================
  // 系统配置 (/core/config/*)
  // ===================================

  async getConfigs(params?: PaginationParams & { 
    name?: string 
    key?: string 
    category?: string 
  }): Promise<ApiResponse<PaginatedData<SystemConfig>>> {
    return await apiClient.get('/core/config/view', { params })
  }

  async getConfigByKey(key: string): Promise<ApiResponse<SystemConfig>> {
    return await apiClient.get(`/core/config/key/${key}`)
  }

  async createConfig(data: Omit<SystemConfig, 'id'>): Promise<ApiResponse<SystemConfig>> {
    return await apiClient.post('/core/config/add', data)
  }

  async updateConfig(id: string, data: Partial<SystemConfig>): Promise<ApiResponse<SystemConfig>> {
    return await apiClient.post('/core/config/edit', { ...data, id })
  }

  async deleteConfig(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/core/config/del', { id })
  }

  // ===================================
  // 字典管理 (/core/dict/*)
  // ===================================

  async getDictTypes(): Promise<ApiResponse<any[]>> {
    return await apiClient.get('/core/dictType/list')
  }

  async getDictData(type: string): Promise<ApiResponse<any[]>> {
    return await apiClient.get('/core/dictData/list', { params: { type } })
  }
}

// ===================================
// 导出实例
// ===================================

export const systemApi = new SystemApi()
export default systemApi
