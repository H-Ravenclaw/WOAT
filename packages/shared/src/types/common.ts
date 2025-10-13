/**
 * 通用类型定义
 * 设计理念：类型优先，编译时保证正确性
 */

import { ReactNode } from 'react'

// ===================================
// 基础实体接口
// ===================================

export interface BaseEntity {
  id: string | number
  createdAt?: string
  updatedAt?: string
  createdBy?: string
  updatedBy?: string
}

// ===================================
// API相关类型
// ===================================

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  success: boolean
  timestamp?: number
}

export interface PaginatedData<T = any> {
  records: T[]
  total: number
  current: number
  pageSize: number
}

export interface PaginationParams {
  current: number
  pageSize: number
}

// ===================================
// 表格相关类型
// ===================================

export interface TableColumn<T = any> {
  key: string
  title: string
  dataIndex: string
  width?: number | string
  align?: 'left' | 'center' | 'right'
  sorter?: boolean
  ellipsis?: boolean
  render?: (value: any, record: T, index: number) => ReactNode
}

// ===================================
// 表单相关类型
// ===================================

export type FormFieldType = 
  | 'input' 
  | 'password'
  | 'textarea' 
  | 'number' 
  | 'select' 
  | 'radio' 
  | 'checkbox' 
  | 'switch'
  | 'date'
  | 'treeSelect'

export interface Option<T = any> {
  label: string
  value: T
  disabled?: boolean
  title?: string   // TreeSelect需要title属性
  key?: string | number  // React key属性
  children?: Option<T>[] // 树形结构支持
}

export interface FormFieldConfig {
  name: string
  label: string
  type: FormFieldType
  placeholder?: string
  required?: boolean
  disabled?: boolean
  options?: Option[]
  rules?: any[]
  span?: number
  // 远程数据加载配置
  url?: string
  labelField?: string
  valueField?: string
}

export interface SearchFieldConfig extends Omit<FormFieldConfig, 'required'> {
  searchType?: 'exact' | 'like'
}

// ===================================
// CRUD权限类型
// ===================================

export interface CrudPermissions {
  create?: boolean
  read?: boolean
  update?: boolean
  delete?: boolean
  export?: boolean
  import?: boolean
}
