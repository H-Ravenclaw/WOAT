import React, { useState, useEffect, useCallback } from 'react'
import { Card, Table, Button, Space, Divider, Popover, Checkbox } from 'antd'
import { PlusOutlined, SettingOutlined } from '@ant-design/icons'
import { FilterBar } from './FilterBar'
import { useLinkView } from '../contexts/LinkViewContext'
import type { DataTableProps, TableColumnConfig } from './types'


export function DataTable<T = any>({
  tableConfig,
  filterConfig,
  data = [],
  total = 0,
  loading = false,
  onAdd,
  onFilterChange,
  onPaginationChange,
  filterLoading = {},
  addButtonText = '新增',
  reloadTag,
  enableSelection = false,
  onSelectionChange,
}: DataTableProps<T>) {
  const linkView = useLinkView()
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(() => {
    const visibility: Record<string, boolean> = {}
    tableConfig.columns.forEach((col: TableColumnConfig) => {
      visibility[col.key] = col.visible !== false
    })
    return visibility
  })

  // 初始化筛选条件：从 URL/LinkView 同步一次
  useEffect(() => {
    const initSearch = linkView.getSearch()
    setFilters({ ...initSearch })
    // 仅首次同步即可，避免与受控逻辑冲突
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 监听 reload 事件
  useEffect(() => {
    const unsubscribe = linkView.on('reload', () => {
      if (!reloadTag) {
        // 触发数据重新加载
        onFilterChange?.({})
      }
    })
    return unsubscribe
  }, [linkView, reloadTag, onFilterChange])

  // 监听 open-modal 事件
  useEffect(() => {
    const unsubscribe = linkView.on('open-modal', () => {
      onAdd?.()
    })
    return unsubscribe
  }, [linkView, onAdd])

  // 筛选变化时同步到 Context
  const handleFilterChange = useCallback((key: string, value: any) => {
    const merged = { ...filters, [key]: value }
    // 只清理空字符串和 undefined/null，保留 0/false
    const cleaned: Record<string, any> = {}
    Object.keys(merged).forEach((k) => {
      const v = (merged as any)[k]
      if (v !== undefined && v !== null && v !== '') cleaned[k] = v
    })
    setFilters(cleaned)
    onFilterChange?.(cleaned)
  }, [filters, linkView, onFilterChange])

  // 选择变化时同步到 Context
  const handleSelectionChange = useCallback((selectedRowKeys: React.Key[], selectedRows: T[]) => {
    const selection = { 
      keys: selectedRowKeys.map(key => String(key)) as (string | number)[], 
      rows: selectedRows 
    }
    linkView.setSelection(selection)
    onSelectionChange?.(selection)
  }, [linkView, onSelectionChange])

  const handleFilterReset = () => {
    setFilters({})
    onFilterChange?.({})
  }

  const handleColumnVisibilityChange = (checkedKeys: string[]) => {
    const newVisibility: Record<string, boolean> = {}
    tableConfig.columns.forEach((col: TableColumnConfig) => {
      newVisibility[col.key] = checkedKeys.includes(col.key)
    })
    setColumnVisibility(newVisibility)
  }

  const visibleColumns = tableConfig.columns.filter((col: TableColumnConfig) => {
    // 始终显示操作列
    if (col.key === 'action' || col.key === 'user') return true
    return columnVisibility[col.key]
  })

  const handleTableChange = (pagination: any) => {
    onPaginationChange?.(pagination.current, pagination.pageSize)
  }

  return (
    <div style={{ position: 'relative', overflow: 'visible' }}>
      <div style={{ 
        position: 'relative',
        overflow: 'visible',
        height: 'calc(100vh - 120px)',
        paddingBottom: 24
      }}>
        <Card>
          {/* 筛选区 */}
          {filterConfig && (
            <>
              <FilterBar
                config={filterConfig}
                values={filters}
                onChange={handleFilterChange}
                onReset={handleFilterReset}
                loading={filterLoading}
              />
              <Divider />
            </>
          )}

          {/* 操作区 */}
          <div style={{ 
            paddingLeft: 16, 
            marginBottom: 10, 
            display: 'flex', 
            alignItems: 'center' 
          }}>
            <Space size="middle" wrap>
              {onAdd && (
                <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>
                  {addButtonText}
                </Button>
              )}
              
              <Popover
                trigger="click"
                placement="bottomLeft"
                content={
                  <Checkbox.Group
                    value={Object.entries(columnVisibility)
                      .filter(([_, visible]) => visible)
                      .map(([key]) => key)}
                    onChange={handleColumnVisibilityChange}
                  >
                    <Space direction="vertical">
                      {tableConfig.columns
                        .filter((col: TableColumnConfig) => col.key !== 'action' && col.key !== 'user')
                        .map((col: TableColumnConfig) => (
                          <Checkbox key={col.key} value={col.key}>
                            {col.title}
                          </Checkbox>
                        ))}
                    </Space>
                  </Checkbox.Group>
                }
              >
                <Button color="cyan" variant="text" icon={<SettingOutlined />}>
                  列设置
                </Button>
              </Popover>
            </Space>
          </div>

          {/* 表格 */}
          <Table
            {...tableConfig}
            columns={visibleColumns as any}
            dataSource={data}
            loading={loading}
            onChange={handleTableChange}
            rowSelection={enableSelection ? {
              selectedRowKeys: linkView.getSelection().keys,
              onChange: handleSelectionChange,
              getCheckboxProps: () => ({
                disabled: false,
              }),
            } : undefined}
            pagination={{
              ...tableConfig.pagination,
              total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
            }}
          />
        </Card>
      </div>
    </div>
  )
}
