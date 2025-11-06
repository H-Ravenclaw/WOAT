/**
 * 系统配置页面
 * 对应demo项目的 core/config 和 core/dict 功能
 */

import React from 'react'
import { SmartCrudPage, AdminPageWrapper } from '@shared'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface Config extends BaseEntity {
  name: string
  key: string
  value: string
  type: 'string' | 'number' | 'boolean' | 'json'
  category: string
  description?: string
}

const columns: TableColumn<Config>[] = [
  {
    key: 'name',
    title: '配置名称',
    dataIndex: 'name'
  },
  {
    key: 'key',
    title: '配置键',
    dataIndex: 'key',
    width: 180
  },
  {
    key: 'value',
    title: '配置值',
    dataIndex: 'value',
    ellipsis: true,
    width: 200
  },
  {
    key: 'type',
    title: '数据类型',
    dataIndex: 'type',
    width: 100
  },
  {
    key: 'category',
    title: '分类',
    dataIndex: 'category',
    width: 120
  },
  {
    key: 'description',
    title: '说明',
    dataIndex: 'description',
    ellipsis: true
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '配置名称',
    type: 'input'
  },
  {
    name: 'key',
    label: '配置键',
    type: 'input'
  },
  {
    name: 'category',
    label: '配置分类',
    type: 'select',
    options: [
      { label: '系统配置', value: 'system' },
      { label: '邮件配置', value: 'email' },
      { label: '短信配置', value: 'sms' },
      { label: '其他配置', value: 'other' }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '配置名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入配置名称' }]
  },
  {
    name: 'key',
    label: '配置键',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入配置键' }]
  },
  {
    name: 'type',
    label: '数据类型',
    type: 'select',
    required: true,
    options: [
      { label: '字符串', value: 'string' },
      { label: '数字', value: 'number' },
      { label: '布尔值', value: 'boolean' },
      { label: 'JSON对象', value: 'json' }
    ]
  },
  {
    name: 'category',
    label: '配置分类',
    type: 'select',
    required: true,
    options: [
      { label: '系统配置', value: 'system' },
      { label: '邮件配置', value: 'email' },
      { label: '短信配置', value: 'sms' },
      { label: '其他配置', value: 'other' }
    ]
  },
  {
    name: 'value',
    label: '配置值',
    type: 'textarea',
    required: true,
    rules: [{ required: true, message: '请输入配置值' }]
  },
  {
    name: 'description',
    label: '配置说明',
    type: 'textarea'
  }
]

const ConfigListPage: React.FC = () => {
  return (
    <AdminPageWrapper 
      title="系统配置" 
      description="系统参数与功能开关配置控制台"
    >
      <SmartCrudPage<Config>
        title="系统配置"
        endpoint="/core/config"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
      />
    </AdminPageWrapper>
  )
}

export default ConfigListPage
