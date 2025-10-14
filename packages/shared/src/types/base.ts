/**
 * 基础类型定义
 */

// ========================================
// 基础实体
// ========================================

export interface BaseEntity {
  id: string | number
  createTime?: string
  updateTime?: string
  createdBy?: string
  updatedBy?: string
  tenantId?: string | number
  tenantName?: string
  [key: string]: any
}

// ========================================
// 通用类型
// ========================================

export type Nullable<T> = T | null | undefined

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export interface TreeNode<T = any> {
  key: string | number
  value: string | number
  label: string
  title?: string
  children?: TreeNode<T>[]
  disabled?: boolean
  data?: T
  [key: string]: any
}

export interface Option<T = any> {
  label: string
  value: T
  disabled?: boolean
  children?: Option<T>[]
  [key: string]: any
}

// ========================================
// 状态类型
// ========================================

export type Status = 'enabled' | 'disabled'

export type LoadingState = 'idle' | 'loading' | 'success' | 'error'

export interface AsyncState<T = any> {
  data: T | null
  loading: boolean
  error: Error | null
  status: LoadingState
}

// ========================================
// 字典类型
// ========================================

export interface DictItem {
  label: string
  value: string | number
  type?: string
  color?: string
  sort?: number
  remark?: string
  status?: Status
}

