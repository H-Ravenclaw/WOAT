import { User, CreateUserRequest, UpdateUserRequest } from '@/core/types'
import httpClient from '@shared/core/http'

export interface UserListParams {
  page?: number
  pageSize?: number
  username?: string
  status?: string
  orgId?: string
  phone?: string
  postId?: string
  tenantId?: string
  roleId?: string
  companyName?: string
}

export const userService = {
  // List users with pagination and filters -> GET core/admin/view
  async getUsers(params: UserListParams = {}) {
    const { page = 1, pageSize = 10, username, status, orgId, phone, postId, tenantId, roleId, companyName } = params
    const query = {
      name: undefined, // 预留：如需按姓名搜索
      account: username || undefined,
      phone: phone || undefined,
      status: status || undefined,
      orgId: orgId || undefined,
      postId: postId || undefined,
      tenantId: tenantId || undefined,
      roleId: roleId || undefined,
      companyName: companyName || undefined,
      size: pageSize,
      current: page,
    }
    const res = await httpClient.get<any>('/core/admin/view', { params: query })
    const data = res?.data ?? res
    const items: User[] = (data?.items || data?.records || data?.rows || data?.list || []) as User[]
    const total: number = (data?.total ?? data?.count ?? items.length) as number
    return { items, total }
  },

  // Tenants list for filter: GET /core/tenant/view
  async getTenants(params: {
    companyName?: string
    contactUserName?: string
    contactPhone?: string
    status?: string | number
    size?: number
    current?: number
  } = {}) {
    const { size = 50, current = 1, ...rest } = params
    const res = await httpClient.get<any>('/core/tenant/view', {
      params: { size, current, ...rest },
    })
    const data = res?.data ?? res
    const items = (data?.items || data?.records || data?.rows || data?.list || []) as any[]
    return items
  },

  // Posts list for filter: GET /core/post/view
  async getPosts(params: { name?: string; size?: number; current?: number } = {}) {
    const { size = 50, current = 1, name } = params
    const res = await httpClient.get<any>('/core/post/view', {
      params: { size, current, name: name || undefined },
    })
    const data = res?.data ?? res
    const items = (data?.items || data?.records || data?.rows || data?.list || []) as any[]
    return items
  },

  // Org tree: GET /core/org/parent
  async getOrgTree() {
    const res = await httpClient.get<any>('/core/org/parent')
    const data = res?.data ?? res
    return data?.items || data?.records || data?.rows || data?.list || data || []
  },

  // Roles list: GET /core/role/list
  async getRoles() {
    const res = await httpClient.get<any>('/core/role/list')
    const data = res?.data ?? res
    return data?.items || data?.records || data?.rows || data?.list || data || []
  },

  // Get a single user
  async getUser(id: string) {
    return httpClient.get<User>(`/users/${id}`)
  },

  // Create user
  async createUser(data: CreateUserRequest) {
    return httpClient.post<User>('/core/admin/add', data)
  },

  // Update user
  async updateUser(id: string, data: UpdateUserRequest) {
    return httpClient.post<User>('/core/admin/edit', { ...data, id })
  },

  // Delete user
  async deleteUser(id: string) {
    return httpClient.delete(`/users/${id}`)
  },
}
