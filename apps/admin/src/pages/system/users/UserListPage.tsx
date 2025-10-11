/**
 * 用户管理页面
 * 使用shared包的CrudPage组件，展示配置驱动开发的威力
 */

import React from 'react'
import { CrudPage } from '@shared'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

// ===================================
// 用户数据类型
// ===================================

interface User extends BaseEntity {
  username: string
  name: string
  email?: string
  phone?: string
  status: 'enabled' | 'disabled'
  roleNames?: string
  orgName?: string
}

// ===================================
// 表格列配置 (配置驱动)
// ===================================

const columns: TableColumn<User>[] = [
  {
    key: 'username',
    title: '用户名',
    dataIndex: 'username',
    width: 120
  },
  {
    key: 'name',
    title: '姓名',
    dataIndex: 'name',
    width: 100
  },
  {
    key: 'email',
    title: '邮箱',
    dataIndex: 'email',
    ellipsis: true
  },
  {
    key: 'phone',
    title: '手机号',
    dataIndex: 'phone',
    width: 120
  },
  {
    key: 'roleNames',
    title: '角色',
    dataIndex: 'roleNames',
    width: 120
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: (status: string) => (
      <span style={{
        color: status === 'enabled' ? '#52c41a' : '#ff4d4f'
      }}>
        {status === 'enabled' ? '启用' : '禁用'}
      </span>
    )
  },
  {
    key: 'createdAt',
    title: '创建时间',
    dataIndex: 'createdAt',
    width: 160
  }
]

// ===================================
// 搜索表单配置
// ===================================

const searchFields: SearchFieldConfig[] = [
  {
    name: 'username',
    label: '用户名',
    type: 'input',
    placeholder: '请输入用户名'
  },
  {
    name: 'name',
    label: '姓名',
    type: 'input',
    placeholder: '请输入姓名'
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    placeholder: '请选择状态',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '禁用', value: 'disabled' }
    ]
  }
]

// ===================================
// 表单字段配置
// ===================================

const formFields: FormFieldConfig[] = [
  {
    name: 'username',
    label: '用户名',
    type: 'input',
    required: true,
    placeholder: '请输入用户名',
    rules: [
      { required: true, message: '请输入用户名' },
      { min: 3, max: 20, message: '用户名长度为3-20个字符' }
    ]
  },
  {
    name: 'name',
    label: '姓名',
    type: 'input',
    required: true,
    placeholder: '请输入姓名',
    rules: [
      { required: true, message: '请输入姓名' },
      { max: 50, message: '姓名不能超过50个字符' }
    ]
  },
  {
    name: 'email',
    label: '邮箱',
    type: 'input',
    placeholder: '请输入邮箱',
    rules: [
      { type: 'email', message: '请输入有效的邮箱地址' }
    ]
  },
  {
    name: 'phone',
    label: '手机号',
    type: 'input',
    placeholder: '请输入手机号',
    rules: [
      { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }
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
    ],
    rules: [
      { required: true, message: '请选择状态' }
    ]
  }
]

// ===================================
// 页面组件 (仅需配置，无需编写CRUD逻辑!)
// ===================================

const UserListPage: React.FC = () => {
  return (
    <CrudPage<User>
      title="用户管理"  
      endpoint="/core/admin"
      columns={columns}
      searchFields={searchFields}
      formFields={formFields}
      permissions={{
        create: true,
        read: true,
        update: true,
        delete: true,
        export: true,
        import: true
      }}
      crudOptions={{
        buildParams: params => (
          { name: "", ...params }
        )
      }}
    />
  )
}

export default UserListPage
