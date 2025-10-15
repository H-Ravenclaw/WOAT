/**
 * 摄像头管理页面
 * 对应demo项目的摄像头设备管理功能
 */

import React from 'react'
import { SmartCrudPage } from '@shared'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface Camera extends BaseEntity {
  name: string
  deviceId: string
  ip: string
  port: number
  username: string
  status: 'online' | 'offline'
  location: string
  brand: string
}

const columns: TableColumn<Camera>[] = [
  {
    key: 'name',
    title: '摄像头名称',
    dataIndex: 'name'
  },
  {
    key: 'deviceId',
    title: '设备ID',
    dataIndex: 'deviceId',
    width: 150
  },
  {
    key: 'ip',
    title: 'IP地址',
    dataIndex: 'ip',
    width: 120
  },
  {
    key: 'port',
    title: '端口',
    dataIndex: 'port',
    width: 80
  },
  {
    key: 'brand',
    title: '设备品牌',
    dataIndex: 'brand',
    width: 100
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: (status: string) => (
      <span style={{ color: status === 'online' ? '#52c41a' : '#ff4d4f' }}>
        {status === 'online' ? '在线' : '离线'}
      </span>
    )
  },
  {
    key: 'location',
    title: '安装位置',
    dataIndex: 'location',
    ellipsis: true
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '摄像头名称',
    type: 'input'
  },
  {
    name: 'ip',
    label: 'IP地址',
    type: 'input'
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '在线', value: 'online' },
      { label: '离线', value: 'offline' }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '摄像头名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入摄像头名称' }]
  },
  {
    name: 'deviceId',
    label: '设备ID',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入设备ID' }]
  },
  {
    name: 'ip',
    label: 'IP地址',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入IP地址' }]
  },
  {
    name: 'port',
    label: '端口号',
    type: 'number',
    required: true,
    rules: [{ required: true, message: '请输入端口号' }]
  },
  {
    name: 'username',
    label: '用户名',
    type: 'input',
    required: true
  },
  {
    name: 'password',
    label: '密码',
    type: 'password',
    required: true
  },
  {
    name: 'brand',
    label: '设备品牌',
    type: 'select',
    options: [
      { label: '海康威视', value: 'hikvision' },
      { label: '大华', value: 'dahua' },
      { label: '宇视', value: 'uniview' }
    ]
  },
  {
    name: 'location',
    label: '安装位置',
    type: 'input',
    required: true
  }
]

const CameraListPage: React.FC = () => {
  return (
    <SmartCrudPage<Camera>
      title="摄像头管理"
      endpoint="/gbs/device"
      columns={columns}
      searchFields={searchFields}
      formFields={formFields}
    />
  )
}

export default CameraListPage
