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
  account: string       // 用户名
  name: string          // 昵称
  phone?: string        // 电话号码
  status: 'enabled' | 'disabled'
  roleName?: string     // 角色
  orgName?: string      // 机构
  createdAt?: string
  
  // 👈 保留旧字段名以便兼容
  username?: string
  email?: string
  roleNames?: string
}

// ===================================
// 表格列配置 (配置驱动)
// ===================================

const columns: TableColumn<User>[] = [
  {
    key: 'userInfo',
    title: '用户信息',
    dataIndex: 'account',
    width: 120,
    render: (_, record: User) => (
      <div className="user-info-cell">
        <div className="user-account">{record.account}</div>
        <div className="user-name">{record.name}</div>
        <div className="user-phone">{record.phone}</div>
      </div>
    )
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: (status: string) => (
      <span className={`status-tag ${status}`}>
        {status === 'enabled' ? '启用' : '停用'}
      </span>
    )
  },
  {
    key: 'roleName',
    title: '角色',
    dataIndex: 'name',
    width: 120
  },
  {
    key: 'orgName',
    title: '机构',
    dataIndex: 'orgName',
    width: 140,
    ellipsis: true
  },
]

// ===================================
// 搜索表单配置
// ===================================

const searchFields: SearchFieldConfig[] = [
  {
    name: 'account',
    label: '用户名',
    type: 'input',
    placeholder: '请输入用户名'
  },
  {
    name: 'phone',
    label: '电话号码',
    type: 'input',
    placeholder: '请输入电话号码'
  },
  {
    name: 'roleName',
    label: '角色',
    type: 'input',
    placeholder: '请输入角色'
  },
  {
    name: 'orgName',
    label: '机构',
    type: 'input',
    placeholder: '请输入机构名称'
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    placeholder: '请选择状态',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '停用', value: 'disabled' }
    ]
  }
]

// ===================================
// 表单字段配置
// ===================================

const formFields: FormFieldConfig[] = [
  {
    name: 'account',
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
    label: '昵称',
    type: 'input',
    required: true,
    placeholder: '请输入昵称',
    rules: [
      { required: true, message: '请输入昵称' },
      { max: 50, message: '昵称不能超过50个字符' }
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
