/**
 * 表格Hook
 */

import { useState, useCallback } from 'react'
import type { TableColumn } from '../types'

interface UseTableOptions<T = any> {
  columns: TableColumn<T>[]
  dataSource?: T[]
  rowKey?: string | ((record: T) => string)
  pageSize?: number
}

export function useTable<T = any>(options: UseTableOptions<T>) {
  const { columns, dataSource = [], rowKey = 'id', pageSize = 10 } = options
  
  // 分页状态
  const [current, setCurrent] = useState(1)
  const [size, setSize] = useState(pageSize)
  
  // 排序状态
  const [sortField, setSortField] = useState<string>()
  const [sortOrder, setSortOrder] = useState<'ascend' | 'descend'>()
  
  // 筛选状态
  const [filters, setFilters] = useState<Record<string, any[]>>({})
  
  // 选择状态
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [selectedRows, setSelectedRows] = useState<T[]>([])
  
  // 处理表格变化
  const handleTableChange = useCallback((pagination: any, filters: any, sorter: any) => {
    // 分页变化
    if (pagination) {
      setCurrent(pagination.current)
      setSize(pagination.pageSize)
    }
    
    // 筛选变化
    if (filters) {
      setFilters(filters)
    }
    
    // 排序变化
    if (sorter) {
      setSortField(sorter.field)
      setSortOrder(sorter.order)
    }
  }, [])
  
  // 处理选择变化
  const handleSelectionChange = useCallback((keys: React.Key[], rows: T[]) => {
    setSelectedRowKeys(keys)
    setSelectedRows(rows)
  }, [])
  
  // 清空选择
  const clearSelection = useCallback(() => {
    setSelectedRowKeys([])
    setSelectedRows([])
  }, [])
  
  // 重置表格
  const reset = useCallback(() => {
    setCurrent(1)
    setSize(pageSize)
    setSortField(undefined)
    setSortOrder(undefined)
    setFilters({})
    clearSelection()
  }, [pageSize])
  
  return {
    // 表格配置
    tableProps: {
      columns,
      dataSource,
      rowKey,
      pagination: {
        current,
        pageSize: size,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total: number) => `共 ${total} 条`
      },
      onChange: handleTableChange
    },
    
    // 选择配置
    rowSelection: {
      selectedRowKeys,
      onChange: handleSelectionChange
    },
    
    // 状态
    current,
    size,
    sortField,
    sortOrder,
    filters,
    selectedRowKeys,
    selectedRows,
    
    // 方法
    clearSelection,
    reset
  }
}
