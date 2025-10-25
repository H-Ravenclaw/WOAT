/**
 * CRUD相关类型定义
 */

import { BaseEntity } from './base'
import { FormFieldConfig, SearchFieldConfig } from './form'
import { TableColumn } from './table'

// ========================================
// CRUD权限
// ========================================

export interface CrudPermissions {
  create?: boolean
  read?: boolean
  update?: boolean
  delete?: boolean
  import?: boolean
  export?: boolean
  batchDelete?: boolean
  [key: string]: boolean | undefined
}

// ========================================
// CRUD功能配置
// ========================================

export interface CrudFeatures {
  // 基础功能
  create?: boolean | { disabled?: boolean; permission?: string }
  update?: boolean | { disabled?: boolean; permission?: string }
  delete?: boolean | { disabled?: boolean; permission?: string }
  
  // 批量操作
  batchDelete?: boolean | { disabled?: boolean; permission?: string }
  batchUpdate?: boolean | { disabled?: boolean; permission?: string; fields?: string[] }
  
  // 导入导出
  import?: boolean | {
    disabled?: boolean
    permission?: string
    templateUrl?: string
    acceptTypes?: string[]
    maxSize?: number
  }
  export?: boolean | {
    disabled?: boolean
    permission?: string
    fileName?: string
    exportAll?: boolean
  }
  
  // 高级搜索
  advancedSearch?: boolean | {
    disabled?: boolean
    defaultCollapsed?: boolean
  }
  
  // 行展开
  expandable?: boolean | {
    expandedRowRender?: (record: any) => React.ReactNode
    rowExpandable?: (record: any) => boolean
  }
  
  // 行选择
  selection?: boolean | {
    type?: 'checkbox' | 'radio'
    onChange?: (selectedRowKeys: React.Key[], selectedRows: any[]) => void
  }
  
  // 自定义操作
  customActions?: Array<{
    key: string
    title: string
    icon?: React.ReactNode
    onClick?: (record?: any) => void
    permission?: string
    visible?: boolean | ((record?: any) => boolean)
    disabled?: boolean | ((record?: any) => boolean)
    danger?: boolean
    confirm?: boolean | string
  }>
}

// ========================================
// CRUD页面配置
// ========================================

export interface CrudPageConfig<T extends BaseEntity = any> {
  // 基础配置
  title: string
  endpoint: string
  rowKey?: string | ((record: T) => string)
  
  // 列配置
  columns: TableColumn<T>[]
  
  // 搜索配置
  searchFields?: SearchFieldConfig[]
  
  // 表单配置
  formFields?: FormFieldConfig[]
  
  // 权限配置
  permissions?: CrudPermissions
  
  // 功能配置
  features?: CrudFeatures
  
  // 请求配置（支持字符串路径或函数）
  api?: {
    list?: string | (() => Promise<any>)
    create?: string | ((data: any) => Promise<any>)
    update?: string | ((data: any) => Promise<any>)
    delete?: string | ((id: any) => Promise<any>)
    batchDelete?: string
    import?: string
    export?: string
    [key: string]: string | Function | undefined
  }
  
  // 请求参数处理
  requestHandler?: {
    list?: (params: any) => any
    create?: (data: any) => any
    update?: (data: any) => any
    delete?: (id: any) => any
  }
  
  // 响应数据处理
  responseHandler?: {
    list?: (response: any) => any
    create?: (response: any) => any
    update?: (response: any) => any
    delete?: (response: any) => any
  }
  
  // 钩子函数
  hooks?: {
    beforeCreate?: (data: any) => Promise<any> | any
    afterCreate?: (data: any, response: any) => void
    beforeUpdate?: (data: any) => Promise<any> | any
    afterUpdate?: (data: any, response: any) => void
    beforeDelete?: (id: any) => Promise<boolean> | boolean
    afterDelete?: (id: any) => void
    onSearchChange?: (params: any) => void
    onPageChange?: (page: number, size: number) => void
  }
  
  // UI配置
  ui?: {
    tableHeight?: number | 'auto'
    formWidth?: number | string
    formLayout?: 'horizontal' | 'vertical' | 'inline'
    searchLayout?: 'horizontal' | 'vertical' | 'inline'
    searchCollapsible?: boolean
    searchDefaultCollapsed?: boolean
    modalDestroyOnClose?: boolean
  }
  
  // 表单初始值
  initialValues?: Record<string, any>
  
  // 模态框关闭回调
  onModalClose?: () => void
  
  // 外部触发新增（通过改变这个值来触发）
  triggerCreate?: number
}

// ========================================
// CRUD Hook配置
// ========================================

export interface UseCrudOptions<T = any> {
  endpoint: string
  initialPage?: number
  initialPageSize?: number
  autoLoad?: boolean
  
  // 初始化参数（仅在首次加载时使用）
  initialParams?: Record<string, any>
  
  // 默认参数（每次请求都会携带）
  defaultParams?: Record<string, any>
  
  // 自定义参数构建函数
  buildParams?: (baseParams: Record<string, any>) => Record<string, any>
  
  // 自定义API路径或函数
  api?: {
    list?: string | ((params?: any) => Promise<any>)
    create?: string | ((data: any) => Promise<any>)
    update?: string | ((data: any) => Promise<any>)
    delete?: string | ((id: any) => Promise<any>)
  }
  
  // 响应数据转换
  transformResponse?: {
    list?: (data: any) => { records: T[]; total: number }
    create?: (data: any) => T
    update?: (data: any) => T
    delete?: (data: any) => any
  }
  
  // 错误处理
  onError?: (error: Error, type: 'list' | 'create' | 'update' | 'delete') => void
}

// ========================================
// CRUD Hook返回值
// ========================================

export interface CrudResult<T = any> {
  // 数据状态
  data: T[]
  total: number
  current: number
  size: number
  loading: boolean
  error: Error | null
  
  // 选中状态
  selectedRowKeys: React.Key[]
  selectedRows: T[]
  
  // CRUD操作
  create: (data: Omit<T, 'id'>) => Promise<void>
  update: (id: string | number, data: Partial<T>) => Promise<void>
  remove: (id: string | number) => Promise<void>
  batchRemove: (ids: (string | number)[]) => Promise<void>
  
  // 查询操作
  search: (params: any) => void
  changePage: (page: number, size?: number) => void
  refresh: () => void
  
  // 选择操作
  selectRows: (keys: React.Key[], rows: T[]) => void
  clearSelection: () => void
  
  // 状态重置
  reset: () => void
}