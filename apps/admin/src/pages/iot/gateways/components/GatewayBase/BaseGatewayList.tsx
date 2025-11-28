/**
 * 网关管理基础列表组件
 * 提供通用的网关列表 CRUD 功能，各类型网关继承扩展
 */

import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper } from '@shared'
import type { TableColumn, FormFieldConfig, SearchFieldConfig, BaseEntity } from '@shared'
import { Button, Space, message } from 'antd'
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import { PermissionButton } from '@/components/PermissionButton'

export interface BaseGatewayListProps<T extends BaseEntity = any> {
  title: string
  description: string
  endpoint: string
  columns: TableColumn<T>[]
  searchFields: SearchFieldConfig[]
  formFields: FormFieldConfig[]
  customActionRender?: (record: T, actions: { onEdit: (record: T) => void }) => React.ReactNode
  onViewChildren?: (record: T) => void
  headerActions?: React.ReactNode // 额外的头部操作按钮
  api?: {
    list?: string | ((params?: any) => Promise<any>)
    create?: string | ((data: any) => Promise<any>)
    update?: string | ((data: any) => Promise<any>)
    delete?: string | ((id: any) => Promise<any>)
  }
}

export function BaseGatewayList<T extends BaseEntity = any>({
  title,
  description,
  endpoint,
  columns,
  searchFields,
  formFields,
  customActionRender,
  onViewChildren,
  headerActions: extraHeaderActions, // 重命名避免冲突
  api: customApi
}: BaseGatewayListProps<T>) {
  const [refreshKey, setRefreshKey] = useState(0)
  const [triggerCreate, setTriggerCreate] = useState(0)

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
    message.success('刷新成功')
  }

  const handleCreate = () => {
    setTriggerCreate(prev => prev + 1)
  }

  const headerActions = (
    <Space>
      <PermissionButton
        type="primary"
        icon={<PlusOutlined />}
        onClick={handleCreate}
        permission="gateways-dtu:add"
      >
        新增
      </PermissionButton>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
      >
        刷新
      </Button>
      {extraHeaderActions}
    </Space>
  )

  return (
    <AdminPageWrapper
      title={title}
      description={description}
      headerActions={headerActions}
    >
      <SmartCrudPage<T>
        key={refreshKey}
        title=""
        endpoint={endpoint}
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        customActionRender={customActionRender}
        triggerCreate={triggerCreate}
        toolbar={false}
        api={customApi || {
          list: `${endpoint}/view`,
          create: `${endpoint}/add`,
          update: `${endpoint}/edit`,
          delete: `${endpoint}/del`
        }}
      />
    </AdminPageWrapper>
  )
}

