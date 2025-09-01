// Base types
export interface BaseEntity {
  id: string
  createdAt: Date
  updatedAt: Date
}

// User types
export interface User extends BaseEntity {
  // Backend-aligned fields
  account: string
  name: string
  email?: string
  phone?: string
  orgId?: string
  postId?: string
  roleId?: string
  companyName?: string
  tenantId?: string
  status: string | number // e.g. 'enable' | 'disable' | 0 | 1
  gender?: number // 1: 男, 2: 女
  description?: string // 用户简介
  lastLoginTime?: string | Date // 最后登陆时间
  // Display helpers (from list response)
  orgName?: string
  postName?: string
  roleName?: string
  tenantName?: string
  company?: { id?: string; name?: string }
  post?: { id?: string; name?: string }
  org?: { id?: string; name?: string }
  // Legacy/demo compatibility fields (optional)
  username?: string
  avatar?: string
  role?: UserRole
  userStatus?: UserStatus
}

// Expand to cover both demo/admin UI usage and backward compatibility
export type UserRole = 'admin' | 'manager' | 'user' | 'operator' | 'viewer'
export type UserStatus = 'active' | 'inactive' | 'banned' | 'suspended'

// Device types
export interface Device extends BaseEntity {
  name: string
  type: DeviceType
  status: DeviceStatus
  location?: string
  description?: string
  lastHeartbeat?: Date
  metadata: Record<string, any>
}

export type DeviceType = 'sensor' | 'gateway' | 'actuator' | 'camera'
export type DeviceStatus = 'online' | 'offline' | 'error' | 'maintenance'

// API Response types
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  timestamp: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// Device request payloads
export interface CreateDeviceRequest {
  name: string
  type: DeviceType
  status: DeviceStatus
  location?: string
  description?: string
  metadata?: Record<string, any>
}

export interface UpdateDeviceRequest extends Partial<CreateDeviceRequest> {}

// Form types
export interface LoginForm {
  username: string
  password: string
  remember?: boolean
  captcha?: string
  code?: string // 验证码参数，匹配原项目接口
}

// User request payloads
export interface CreateUserRequest {
  account: string
  name: string
  email?: string
  phone?: string
  orgId?: string
  postId?: string
  roleId?: string
  roleIds?: string[] // 支持多选角色
  tenantId?: string
  companyName?: string
  status: string | number // 'enable' | 'disable' | 0 | 1
  gender?: number // 1: 男, 2: 女
  description?: string // 用户简介
  password?: string // 若后端要求新增必填，可在表单层控制必填
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  id: string
}

// Chart data types
export interface ChartDataPoint {
  timestamp: string
  value: number
  label?: string
}

export interface TimeSeriesData {
  deviceId: string
  deviceName: string
  data: ChartDataPoint[]
}
