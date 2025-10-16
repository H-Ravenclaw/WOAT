/**
 * 组织管理页面
 * 对应demo项目的 core/org 功能
 */

import React from 'react'
import { SmartCrudPage, AdminPageWrapper } from '@shared'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface Organization extends BaseEntity {
  name: string
  code: string
  leader?: string
  phone?: string
  parentName?: string
  status: 'enabled' | 'disabled'
}

const columns: TableColumn<Organization>[] = [
  {
    key: 'name',
    title: '机构名称',
    dataIndex: 'name'
  },
  {
    key: 'code',
    title: '机构编码',
    dataIndex: 'code',
    width: 120
  },
  {
    key: 'leader',
    title: '负责人',
    dataIndex: 'leader',
    width: 100
  },
  {
    key: 'phone',
    title: '联系电话',
    dataIndex: 'phone',
    width: 120
  },
  {
    key: 'parentName',
    title: '上级机构',
    dataIndex: 'parentName',
    width: 120
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: (status: string) => (
      <span className={`status-tag ${status === 'enabled' ? 'enabled' : 'disabled'}`}>
        {status === 'enabled' ? '启用' : '禁用'}
      </span>
    )
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '机构名称',
    type: 'input'
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '禁用', value: 'disabled' }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '机构名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入机构名称' }]
  },
  {
    name: 'code',
    label: '机构编码',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入机构编码' }]
  },
  {
    name: 'leader',
    label: '负责人',
    type: 'input'
  },
  {
    name: 'phone',
    label: '联系电话',
    type: 'input',
    rules: [{ pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }]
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

const OrgListPage: React.FC = () => {
  return (
    <AdminPageWrapper 
      title="组织管理" 
      description="企业组织架构与层级管理控制台"
    >
      <SmartCrudPage<Organization>
        title=""
        endpoint="/core/org"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
      />
    </AdminPageWrapper>
  )
}

export default OrgListPage
