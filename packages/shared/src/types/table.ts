/**
 * 表格相关类型定义
 */

import React from 'react'
import { ColumnType } from 'antd/es/table'
import { BaseEntity } from './base'

// ========================================
// 表格列类型
// ========================================

export type TableColumnType = 
  | 'text'
  | 'number'
  | 'date'
  | 'datetime'
  | 'time'
  | 'status'
  | 'tag'
  | 'tags'
  | 'switch'
  | 'image'
  | 'link'
  | 'progress'
  | 'rate'
  | 'code'
  | 'json'
  | 'action'
  | 'custom'

// ========================================
// 表格列配置
// ========================================

export interface TableColumn<T = any> extends Omit<ColumnType<T>, 'dataIndex'> {
  // 基础属性
  key: string
  dataIndex?: string | string[]
  title: string
  type?: TableColumnType
  
  // 显示配置
  width?: number | string
  align?: 'left' | 'center' | 'right'
  ellipsis?: boolean
  fixed?: 'left' | 'right'
  hidden?: boolean
  
  // 排序配置
  sorter?: boolean | ((a: T, b: T) => number)
  sortOrder?: 'ascend' | 'descend'
  defaultSortOrder?: 'ascend' | 'descend'
  
  // 筛选配置
  filters?: Array<{ text: string; value: any; children?: any[] }>
  filterMode?: 'menu' | 'tree'
  filterSearch?: boolean
  onFilter?: (value: any, record: T) => boolean
  
  // 搜索配置
  searchable?: boolean // 是否可搜索
  searchType?: 'input' | 'select' | 'date' | 'dateRange' // 搜索类型
  
  // 字典配置
  dict?: string // 字典类型
  
  // 格式化配置
  format?: string // 日期格式等
  precision?: number // 数字精度
  prefix?: string // 前缀
  suffix?: string // 后缀
  
  // 状态配置（用于status类型）
  statusMap?: Record<string | number, {
    text: string
    color?: string
    icon?: React.ReactNode
  }>
  
  // 标签配置（用于tag/tags类型）
  tagColor?: string | ((value: any) => string)
  tagColors?: string[] // 多标签时的颜色数组
  
  // 链接配置（用于link类型）
  linkUrl?: string | ((record: T) => string)
  linkTarget?: '_blank' | '_self' | '_parent' | '_top'
  
  // 图片配置（用于image类型）
  imageWidth?: number
  imageHeight?: number
  imagePlaceholder?: string
  imagePreview?: boolean
  
  // 开关配置（用于switch类型）
  switchLoading?: boolean
  onSwitchChange?: (checked: boolean, record: T) => Promise<void> | void
  
  // 操作配置（用于action类型）
  actions?: Array<{
    key: string
    title: string
    icon?: React.ReactNode
    type?: 'link' | 'text' | 'primary' | 'default'
    danger?: boolean
    disabled?: boolean | ((record: T) => boolean)
    visible?: boolean | ((record: T) => boolean)
    onClick?: (record: T) => void
    confirm?: boolean | string
    permission?: string
  }>
  
  // 自定义渲染
  render?: (value: any, record: T, index: number) => React.ReactNode
  
  // 可编辑配置
  editable?: boolean
  editType?: 'input' | 'number' | 'select' | 'date'
  editOptions?: any[]
  onEdit?: (value: any, record: T) => Promise<void> | void
  
  // 复制功能
  copyable?: boolean
  
  // 提示信息
  tooltip?: string | ((record: T) => string)
  
  // 自定义属性
  [key: string]: any
}

// ========================================
// 表格配置
// ========================================

export interface TableConfig<T extends BaseEntity = any> {
  // 列配置
  columns: TableColumn<T>[]
  
  // 数据配置
  dataSource?: T[]
  rowKey?: string | ((record: T) => string)
  
  // 分页配置
  pagination?: false | {
    current?: number
    pageSize?: number
    total?: number
    showSizeChanger?: boolean
    showQuickJumper?: boolean
    showTotal?: (total: number, range: [number, number]) => React.ReactNode
    pageSizeOptions?: string[]
  }
  
  // 选择配置
  rowSelection?: {
    type?: 'checkbox' | 'radio'
    selectedRowKeys?: React.Key[]
    onChange?: (selectedRowKeys: React.Key[], selectedRows: T[]) => void
    getCheckboxProps?: (record: T) => any
    selections?: boolean | any[]
    hideSelectAll?: boolean
  }
  
  // 展开配置
  expandable?: {
    expandedRowRender?: (record: T) => React.ReactNode
    expandedRowKeys?: React.Key[]
    onExpand?: (expanded: boolean, record: T) => void
    rowExpandable?: (record: T) => boolean
    defaultExpandedRowKeys?: React.Key[]
    expandRowByClick?: boolean
  }
  
  // 排序配置
  sortOrder?: Record<string, 'ascend' | 'descend'>
  onChange?: (pagination: any, filters: any, sorter: any) => void
  
  // 加载状态
  loading?: boolean
  
  // 滚动配置
  scroll?: {
    x?: number | string | true
    y?: number | string
  }
  
  // 表格尺寸
  size?: 'large' | 'middle' | 'small'
  
  // 边框
  bordered?: boolean
  
  // 表头配置
  showHeader?: boolean
  title?: () => React.ReactNode
  
  // 表尾配置
  footer?: () => React.ReactNode
  
  // 汇总配置
  summary?: (data: T[]) => React.ReactNode
  
  // 空数据配置
  emptyText?: React.ReactNode
  
  // 行配置
  onRow?: (record: T, index?: number) => any
  rowClassName?: (record: T, index: number) => string
  
  // 其他配置
  className?: string
  style?: React.CSSProperties
}

// ========================================
// 表格操作栏配置
// ========================================

export interface TableActionConfig {
  // 左侧操作
  leftActions?: Array<{
    key: string
    title: string
    icon?: React.ReactNode
    type?: 'primary' | 'default' | 'dashed' | 'text' | 'link'
    onClick?: () => void
    permission?: string
    visible?: boolean
  }>
  
  // 右侧操作
  rightActions?: Array<{
    key: string
    title: string
    icon?: React.ReactNode
    onClick?: () => void
    permission?: string
    visible?: boolean
  }>
  
  // 批量操作
  batchActions?: Array<{
    key: string
    title: string
    icon?: React.ReactNode
    onClick?: (selectedRows: any[]) => void
    permission?: string
    visible?: boolean | ((selectedRows: any[]) => boolean)
    disabled?: boolean | ((selectedRows: any[]) => boolean)
  }>
  
  // 工具栏配置
  showRefresh?: boolean
  showColumnSetting?: boolean
  showDensity?: boolean
  showFullScreen?: boolean
}
