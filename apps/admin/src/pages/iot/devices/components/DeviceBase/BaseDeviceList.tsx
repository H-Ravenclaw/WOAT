/**
 * 设备列表基础组件
 * 为所有设备类型提供统一的列表管理功能
 */

import React from 'react'
import { AdminPageWrapper, SmartCrudPage } from '@shared'
import type { TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import type { BaseDevice, DeviceType } from './types'

export interface BaseDeviceListProps<T extends BaseDevice = BaseDevice> {
  /**
   * 设备类型
   */
  deviceType: DeviceType
  
  /**
   * 页面标题
   */
  title: string
  
  /**
   * 页面描述
   */
  description?: string
  
  /**
   * API 端点配置
   */
  api: {
    list: string | ((params?: any) => Promise<any>)
    detail?: string | ((id: string | number) => Promise<any>)
    create?: string | ((data: any) => Promise<any>)
    update?: string | ((data: any) => Promise<any>)
    delete?: string | ((ids: (string | number)[]) => Promise<any>)
    [key: string]: any
  }
  
  /**
   * 表格列配置
   */
  columns: TableColumn<T>[]
  
  /**
   * 搜索字段配置
   */
  searchFields?: SearchFieldConfig[]
  
  /**
   * 表单字段配置
   */
  formFields?: FormFieldConfig[]
  
  /**
   * 额外的头部操作按钮
   */
  headerActions?: React.ReactNode
  
  /**
   * 扩展的渲染函数
   */
  renderExtra?: () => React.ReactNode
  
  /**
   * 是否显示批量操作
   */
  enableBatchOperations?: boolean
  
  /**
   * 是否显示导出功能
   */
  enableExport?: boolean
  
  /**
   * 自定义行为处理
   */
  onRowAction?: (action: string, record: T) => void
}

export function BaseDeviceList<T extends BaseDevice = BaseDevice>(props: BaseDeviceListProps<T>) {
  const {
    deviceType,
    title,
    description,
    api,
    columns,
    searchFields,
    formFields,
    headerActions,
    renderExtra,
    enableBatchOperations = false,
    enableExport = false,
    onRowAction
  } = props

  return (
    <AdminPageWrapper
      title={title}
      description={description}
      headerActions={headerActions}
    >
      <SmartCrudPage<T>
        title={title}
        endpoint="" // BaseDeviceList 使用 api 对象，不需要 endpoint
        api={api}
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        toolbar={!headerActions} // 如果没有自定义headerActions，则显示默认工具栏
        enableBatchOperations={enableBatchOperations}
        enableExport={enableExport}
        renderExtra={renderExtra}
        rowKey="id"
      />
    </AdminPageWrapper>
  )
}

export default BaseDeviceList

