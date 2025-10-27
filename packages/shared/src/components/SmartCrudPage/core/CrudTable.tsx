/**
 * CrudTable - 数据表格组件
 * 负责渲染数据表格，支持分页、排序、操作列等
 */

import React, { memo } from 'react'
import { Table, Button, Space, Popconfirm, Divider } from 'antd'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnType } from 'antd/es/table'
import type { TableRowSelection } from 'antd/es/table/interface'
import type { BaseEntity } from '../../../types/base'

export interface CrudTableColumn<T = any> extends Omit<ColumnType<T>, 'key'> {
  key: string
}

export interface CrudTableProps<T extends BaseEntity = any> {
  /**
   * 数据源
   */
  dataSource: T[]
  
  /**
   * 表格列配置
   */
  columns: CrudTableColumn<T>[]
  
  /**
   * 加载状态
   */
  loading?: boolean
  
  /**
   * 行键字段
   */
  rowKey?: string | ((record: T) => string)
  
  /**
   * 分页配置
   */
  pagination?: {
    current: number
    pageSize: number
    total: number
    onChange: (page: number, pageSize: number) => void
    showSizeChanger?: boolean
    showQuickJumper?: boolean
    showTotal?: (total: number) => string
  }
  
  /**
   * 行选择配置
   */
  rowSelection?: TableRowSelection<T>
  
  /**
   * 权限配置
   */
  permissions?: {
    update?: boolean
    delete?: boolean
  }
  
  /**
   * 操作列宽度
   */
  actionColumnWidth?: number
  
  /**
   * 编辑回调
   */
  onEdit?: (record: T) => void
  
  /**
   * 删除回调
   */
  onDelete?: (id: React.Key) => void
  
  /**
   * 自定义操作列渲染
   */
  renderActions?: (record: T, defaultActions: { onEdit: (record: T) => void }) => React.ReactNode
  
  /**
   * 完全自定义操作列（优先级最高）
   */
  customActionRender?: (record: T) => React.ReactNode
  
  /**
   * 自定义类名
   */
  className?: string
  
  /**
   * 自定义样式
   */
  style?: React.CSSProperties
}

/**
 * CrudTable 组件
 */
function CrudTableComponent<T extends BaseEntity = any>({
  dataSource,
  columns,
  loading = false,
  rowKey = 'id',
  pagination,
  rowSelection,
  permissions = {},
  actionColumnWidth = 180,
  onEdit,
  onDelete,
  renderActions,
  customActionRender,
  className,
  style
}: CrudTableProps<T>) {
  /**
   * 渲染操作列
   */
  const renderActionColumn = (): ColumnType<T> | null => {
    const { update: canUpdate, delete: canDelete } = permissions
    
    // 如果没有任何操作权限且没有自定义渲染，不显示操作列
    if (!canUpdate && !canDelete && !renderActions && !customActionRender) {
      return null
    }

    return {
      title: '操作',
      key: 'action',
      width: actionColumnWidth,
      fixed: 'right',
      render: (_: any, record: T) => {
        // 优先使用完全自定义的操作列
        if (customActionRender) {
          return customActionRender(record)
        }

        // 使用自定义渲染（提供默认的 onEdit 方法）
        if (renderActions) {
          return renderActions(record, { onEdit: onEdit || (() => {}) })
        }

        // 默认操作列
        return (
          <Space split={<Divider type="vertical" />}>
            {canUpdate && (
              <Button
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => onEdit?.(record)}
              >
                编辑
              </Button>
            )}
            {canDelete && (
              <Popconfirm
                title="确定要删除这条记录吗？"
                onConfirm={() => onDelete?.(record.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                >
                  删除
                </Button>
              </Popconfirm>
            )}
          </Space>
        )
      }
    }
  }

  // 合并操作列
  const actionColumn = renderActionColumn()
  const finalColumns = actionColumn ? [...columns, actionColumn] : columns

  return (
    <Table<T>
      dataSource={dataSource}
      columns={finalColumns}
      loading={loading}
      rowKey={rowKey}
      pagination={pagination}
      rowSelection={rowSelection}
      className={className}
      style={style}
      scroll={{ x: 'max-content' }}
    />
  )
}

/**
 * 导出 memo 优化的组件
 */
export const CrudTable = memo(CrudTableComponent) as typeof CrudTableComponent

CrudTable.displayName = 'CrudTable'

