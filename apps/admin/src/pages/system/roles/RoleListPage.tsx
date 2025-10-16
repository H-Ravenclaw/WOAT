/**
 * 角色管理页面
 * 对应demo项目的 core/role 功能
 * 使用统一的科技感页面包装器
 */

import React from 'react'
import { SmartCrudPage, AdminPageWrapper } from '@shared'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface Role extends BaseEntity {
  name: string
  code: string
  description?: string
  status: 'enabled' | 'disabled'
  sort: number
}

const columns: TableColumn<Role>[] = [
  {
    key: 'name',
    title: '角色名称',
    dataIndex: 'name'
  },
  {
    key: 'code',
    title: '角色编码',
    dataIndex: 'code',
    width: 150
  },
  {
    key: 'description',
    title: '角色描述',
    dataIndex: 'description',
    ellipsis: true
  },
  {
    key: 'sort',
    title: '排序',
    dataIndex: 'sort',
    width: 80
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 120,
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
    label: '角色名称',
    type: 'input',
    placeholder: '请输入角色名称'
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
    label: '角色名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入角色名称' }]
  },
  {
    name: 'code',
    label: '角色编码',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入角色编码' }]
  },
  {
    name: 'sort',
    label: '排序号',
    type: 'number',
    placeholder: '请输入排序号'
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
  },
  {
    name: 'description',
    label: '角色描述',
    type: 'textarea',
    placeholder: '请输入角色描述'
  }
]

const RoleListPage: React.FC = () => {
  return (
    <AdminPageWrapper 
      title="角色管理" 
      description="系统角色配置与权限管理控制台"
    >
      <SmartCrudPage<Role>
        title=""
        endpoint="/core/role"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
      />
    </AdminPageWrapper>
  )
}

export default RoleListPage
