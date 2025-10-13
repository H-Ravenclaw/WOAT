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
  roleName?: string     // 角色名称
  roleNames?: string    // 角色名称列表
  orgName?: string      // 机构名称
  postName?: string     // 岗位名称
  email?: string        // 邮箱
  sex?: string          // 性别
  createdAt?: string
  lastLoginTime?: string // 最后登录时间
  
  // 👈 保留旧字段名以便兼容
  username?: string
}

// ===================================
// 表格列配置 (配置驱动)
// ===================================

const columns: TableColumn<User>[] = [
  {
    key: 'userInfo',
    title: '用户信息',
    dataIndex: 'account',
    width: 200,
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
    width: 120,
    render: (status: string) => (
      <span className={`status-tag ${status}`}>
        {status === 'enabled' ? '启用' : '停用'}
      </span>
    )
  },
  {
    key: 'roleName',
    title: '角色',
    dataIndex: 'roleNames',
    width: 150,
    render: (roleNames: string, record: User) => {
      // 处理角色名称显示，可能是逗号分隔的字符串
      const displayRole = roleNames || record.roleName || '未分配'
      return (
        <span className="role-tag">
          {displayRole}
        </span>
      )
    }
  },
  {
    key: 'orgName',
    title: '机构',
    dataIndex: 'orgName',
    // 不设置固定宽度，让这一列自适应填满剩余空间
    ellipsis: true,
    render: (orgName: string) => orgName || '未分配'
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
    type: 'select',
    placeholder: '请选择角色',
    url: '/core/role/list',
    labelField: 'name',
    valueField: 'name',
    options: [
      { label: '管理员', value: 'admin' },
      { label: '普通用户', value: 'user' }
    ]
  },
  {
    name: 'orgName', 
    label: '机构',
    type: 'treeSelect',
    placeholder: '请选择机构',
    url: '/core/org/parent',
    labelField: 'name', 
    valueField: 'name',
    options: [
      { label: '技术部', value: '技术部' },
      { label: '市场部', value: '市场部' }
    ]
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
    name: 'email',
    label: '邮箱',
    type: 'input',
    placeholder: '请输入邮箱',
    rules: [
      { type: 'email', message: '请输入有效的邮箱地址' }
    ]
  },
  {
    name: 'orgName',
    label: '所属机构',
    type: 'treeSelect',
    placeholder: '请选择机构',
    url: '/core/org/parent',
    labelField: 'name',
    valueField: 'name'
  },
  {
    name: 'roleNames',
    label: '用户角色',
    type: 'select',
    placeholder: '请选择角色',
    url: '/core/role/list',
    labelField: 'name',
    valueField: 'name'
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
    <div className="tech-user-crud-page">
      {/* 科技感装饰元素 */}
      <div className="circuit-board-overlay"></div>
      <div className="data-stream-lines"></div>
      <div className="hud-corners"></div>
      <div className="particle-system"></div>
      
      {/* 全息扫描线 */}
      <div className="holographic-scan"></div>
      
      {/* 能量脉冲环 */}
      <div className="energy-ring"></div>
      
      {/* 数据传输指示器 */}
      <div className="data-transfer-indicator">
        <div className="transfer-dot"></div>
        <div className="transfer-dot"></div>
        <div className="transfer-dot"></div>
        <div className="transfer-dot"></div>
        <div className="transfer-dot"></div>
      </div>
      
      {/* 系统状态HUD */}
      <div className="system-status-hud">
        <div className="status-item">
          <span className="status-label">SYS:</span>
          <span className="status-value">ONLINE</span>
        </div>
        <div className="status-item">
          <span className="status-label">DB:</span>
          <span className="status-value">CONNECTED</span>
        </div>
        <div className="status-item">
          <span className="status-label">NET:</span>
          <span className="status-value">SECURE</span>
        </div>
      </div>
      
      {/* 终端命令行提示 */}
      <div className="terminal-prompt">
        <span className="prompt-symbol">$</span>
        <span className="prompt-text">user-management --mode=advanced --security=maximum</span>
        <div className="cursor"></div>
      </div>
      
      {/* 主要内容 */}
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
    </div>
  )
}

export default UserListPage
