// Base types
export interface BaseEntity {
  id: string
  createdAt: Date
  updatedAt: Date
}

// User types
export interface User extends BaseEntity {
  username: string
  email: string
  name: string
  avatar?: string
  role: UserRole
  status: UserStatus
}

export type UserRole = 'admin' | 'manager' | 'operator' | 'viewer'
export type UserStatus = 'active' | 'inactive' | 'suspended'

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
  username: string
  email: string
  name: string
  role: UserRole
  status: UserStatus
  password: string
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {}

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
