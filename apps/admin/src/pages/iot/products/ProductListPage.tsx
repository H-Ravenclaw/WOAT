/**
 * 产品管理页面
 * 对应demo项目的 iot/product 功能
 */

import React from 'react'
import { SmartCrudPage } from '@shared'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface Product extends BaseEntity {
  name: string
  key: string
  type: 'gateway' | 'device'
  protocol: string
  deviceCount?: number
  status: 'enabled' | 'disabled'
}

const columns: TableColumn<Product>[] = [
  {
    key: 'name',
    title: '产品名称',
    dataIndex: 'name'
  },
  {
    key: 'key',
    title: '产品标识',
    dataIndex: 'key',
    width: 150
  },
  {
    key: 'type',
    title: '产品类型',
    dataIndex: 'type',
    width: 100,
    render: (type: string) => type === 'gateway' ? '网关' : '设备'
  },
  {
    key: 'protocol',
    title: '接入协议',
    dataIndex: 'protocol',
    width: 120
  },
  {
    key: 'deviceCount',
    title: '设备数量',
    dataIndex: 'deviceCount',
    width: 100
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: (status: string) => (
      <span style={{ color: status === 'enabled' ? '#52c41a' : '#ff4d4f' }}>
        {status === 'enabled' ? '启用' : '禁用'}
      </span>
    )
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '产品名称',
    type: 'input',
    placeholder: '请输入产品名称'
  },
  {
    name: 'type',
    label: '产品类型',
    type: 'select',
    options: [
      { label: '网关产品', value: 'gateway' },
      { label: '设备产品', value: 'device' }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '产品名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入产品名称' }]
  },
  {
    name: 'key',
    label: '产品标识',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入产品标识' }]
  },
  {
    name: 'type',
    label: '产品类型',
    type: 'select',
    required: true,
    options: [
      { label: '网关产品', value: 'gateway' },
      { label: '设备产品', value: 'device' }
    ]
  },
  {
    name: 'protocol',
    label: '接入协议',
    type: 'select',
    required: true,
    options: [
      { label: 'MQTT', value: 'mqtt' },
      { label: 'HTTP', value: 'http' },
      { label: 'TCP', value: 'tcp' },
      { label: 'Modbus', value: 'modbus' }
    ]
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    required: true,
    options: [
      { label: '启用', value: 'enabled' },
      { label: '禁用', value: 'disabled' }
    ]
  }
]

const ProductListPage: React.FC = () => {
  return (
    <SmartCrudPage<Product>
      title="产品管理"
      endpoint="/iot/product"
      columns={columns}
      searchFields={searchFields}
      formFields={formFields}
    />
  )
}

export default ProductListPage
