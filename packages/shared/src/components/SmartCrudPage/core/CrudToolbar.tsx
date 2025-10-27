/**
 * CrudToolbar - 工具栏组件
 * 负责渲染工具栏按钮（新增、刷新、导出等）
 */

import React, { memo } from 'react'
import { Button, Space, Card, Popconfirm } from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined, 
  ExportOutlined,
  DeleteOutlined 
} from '@ant-design/icons'

export interface CrudToolbarProps {
  /**
   * 是否显示新增按钮
   */
  showCreate?: boolean
  
  /**
   * 新增按钮文本
   */
  createText?: string
  
  /**
   * 新增回调
   */
  onCreate?: () => void
  
  /**
   * 是否显示刷新按钮
   */
  showRefresh?: boolean
  
  /**
   * 刷新回调
   */
  onRefresh?: () => void
  
  /**
   * 是否显示导出按钮
   */
  showExport?: boolean
  
  /**
   * 导出按钮是否禁用
   */
  exportDisabled?: boolean
  
  /**
   * 导出回调
   */
  onExport?: () => void
  
  /**
   * 是否启用批量操作
   */
  enableBatchOperations?: boolean
  
  /**
   * 选中的行键
   */
  selectedRowKeys?: React.Key[]
  
  /**
   * 批量删除回调
   */
  onBatchDelete?: () => void
  
  /**
   * 额外的工具栏元素（渲染在右侧）
   */
  extra?: React.ReactNode
  
  /**
   * 是否显示卡片容器
   */
  showCard?: boolean
  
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
 * CrudToolbar 组件
 */
export const CrudToolbar = memo<CrudToolbarProps>(({
  showCreate = true,
  createText = '新增',
  onCreate,
  showRefresh = true,
  onRefresh,
  showExport = false,
  exportDisabled = false,
  onExport,
  enableBatchOperations = false,
  selectedRowKeys = [],
  onBatchDelete,
  extra,
  showCard = true,
  className = '',
  style
}) => {
  const toolbar = (
    <div className={`smart-crud-page__toolbar-content ${className}`} style={style}>
      {/* 左侧操作按钮 */}
      <Space className="smart-crud-page__toolbar-left">
        {showCreate && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={onCreate}
          >
            {createText}
          </Button>
        )}
        {enableBatchOperations && (
          <Popconfirm
            title={`确定要删除选中的 ${selectedRowKeys.length} 条记录吗？`}
            onConfirm={onBatchDelete}
            disabled={selectedRowKeys.length === 0}
            okText="确定"
            cancelText="取消"
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRowKeys.length === 0}
            >
              批量删除 {selectedRowKeys.length > 0 && `(${selectedRowKeys.length})`}
            </Button>
          </Popconfirm>
        )}
      </Space>

      {/* 右侧工具按钮 */}
      <Space className="smart-crud-page__toolbar-right">
        {showRefresh && (
          <Button
            icon={<ReloadOutlined />}
            onClick={onRefresh}
          >
            刷新
          </Button>
        )}
        {showExport && (
          <Button
            icon={<ExportOutlined />}
            onClick={onExport}
            disabled={exportDisabled}
          >
            导出
          </Button>
        )}
        {extra}
      </Space>
    </div>
  )

  if (!showCard) {
    return toolbar
  }

  return (
    <Card size="small" style={{ marginBottom: 16 }} className="smart-crud-page__toolbar">
      {toolbar}
    </Card>
  )
})

CrudToolbar.displayName = 'CrudToolbar'

