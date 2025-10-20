/**
 * 设备管理页面
 * 对应demo项目的 iot/device 功能
 */

import React from 'react'
import { SmartCrudPage, AdminPageWrapper } from '@shared'
import { Button, Space } from 'antd'
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface Device extends BaseEntity {
  name: string
  deviceKey: string
  productName: string
  status: 'online' | 'offline' | 'alarm'
  location?: string
  lastOnlineTime?: string
}

const columns: TableColumn<Device>[] = [
  {
    key: 'name',
    title: '设备名称',
    dataIndex: 'name'
  },
  {
    key: 'deviceKey',
    title: '设备标识',
    dataIndex: 'deviceKey',
    width: 160
  },
  {
    key: 'productName',
    title: '所属产品',
    dataIndex: 'productName',
    width: 120
  },
  {
    key: 'status',
    title: '设备状态',
    dataIndex: 'status',
    width: 100,
    render: (status: string) => {
      const colors = {
        online: '#52c41a',
        offline: '#ff4d4f', 
        alarm: '#fa8c16'
      }
      const labels = {
        online: '在线',
        offline: '离线',
        alarm: '告警'
      }
      return (
        <span style={{ color: colors[status as keyof typeof colors] }}>
          {labels[status as keyof typeof labels]}
        </span>
      )
    }
  },
  {
    key: 'location',
    title: '设备位置',
    dataIndex: 'location',
    ellipsis: true
  },
  {
    key: 'lastOnlineTime',
    title: '最后上线',
    dataIndex: 'lastOnlineTime',
    width: 160
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '设备名称',
    type: 'input',
    placeholder: '请输入设备名称'
  },
  {
    name: 'deviceKey',
    label: '设备标识',
    type: 'input',
    placeholder: '请输入设备标识'
  },
  {
    name: 'status',
    label: '设备状态',
    type: 'select',
    options: [
      { label: '在线', value: 'online' },
      { label: '离线', value: 'offline' },
      { label: '告警', value: 'alarm' }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '设备名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入设备名称' }]
  },
  {
    name: 'deviceKey',
    label: '设备标识',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入设备标识' }]
  },
  {
    name: 'productId',
    label: '所属产品',
    type: 'select',
    required: true,
    options: [], // TODO: 动态获取产品列表
    rules: [{ required: true, message: '请选择所属产品' }]
  },
  {
    name: 'location',
    label: '设备位置',
    type: 'input',
    placeholder: '请输入设备安装位置'
  }
]

const DeviceListPage: React.FC = () => {
  // 页面头部操作按钮
  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
      >
        新增
      </Button>
      <Button
        icon={<ReloadOutlined />}
      >
        刷新
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="设备管理" 
      description="管理IoT设备信息、状态监控与配置"
      headerActions={headerActions}
    >
      <SmartCrudPage<Device>
        title=""
        endpoint="/iot/device"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
      />
    </AdminPageWrapper>
  )
}

export default DeviceListPage
