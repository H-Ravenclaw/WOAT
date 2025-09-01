import type { ReactNode } from 'react'
import type { ColumnType } from 'antd/es/table'

export interface TableColumnConfig<T = any> extends Omit<ColumnType<T>, 'render'> {
  key: string
  title: string
  dataIndex?: string
  width?: number
  fixed?: 'left' | 'right'
  sorter?: boolean
  filterable?: boolean
  searchable?: boolean
  render?: (value: any, record: T, index: number) => ReactNode
  visible?: boolean
}

export interface TableConfig<T = any> {
  columns: TableColumnConfig<T>[]
  rowKey?: string | ((record: T) => string)
  expandable?: {
    expandedRowRender?: (record: T) => ReactNode
    expandIcon?: (props: any) => ReactNode
  }
  pagination?: {
    current?: number
    pageSize?: number
    total?: number
    showSizeChanger?: boolean
    showQuickJumper?: boolean
    showTotal?: (total: number, range: [number, number]) => string
  }
  scroll?: {
    x?: number | string
    y?: number | string
  }
  loading?: boolean
  size?: 'small' | 'middle' | 'large'
}

export interface FilterConfig {
  searchFields?: string[]
  statusOptions?: Array<{ label: string; value: string }>
  customFilters?: Array<{
    key: string
    label: string
    type: 'select' | 'treeSelect' | 'input' | 'dateRange'
    options?: Array<{ label: string; value: string }>
    treeData?: any[]
    placeholder?: string
  }>
}

export interface DataTableProps<T = any> {
  tableConfig: TableConfig<T>
  filterConfig?: FilterConfig
  data?: T[]
  total?: number
  loading?: boolean
  onAdd?: () => void
  onFilterChange?: (filters: Record<string, any>) => void
  onPaginationChange?: (page: number, pageSize: number) => void
  filterLoading?: Record<string, boolean>
  addButtonText?: string
  title?: string
  reloadTag?: string
  enableSelection?: boolean
  onSelectionChange?: (selection: { keys: (string | number)[], rows: T[] }) => void
}
