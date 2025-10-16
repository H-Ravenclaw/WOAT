/**
 * 用户管理页面
 * 使用shared包的SmartCrudPage组件，展示配置驱动开发的威力
 */

import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper } from '@shared'
import { Button, Space, Popconfirm, Drawer } from 'antd'
import { MoreOutlined, EditOutlined, DeleteOutlined, BankOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import './style.scss'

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

// 用户详情抽屉组件
const UserDetailDrawer: React.FC<{
  visible: boolean;
  onClose: () => void;
  user: User | null;
}> = ({ visible, onClose, user }) => {
  if (!user) return null;

  return (
    <Drawer
      title={
        <div>
          <span>{`用户详情 - ${user.name}`}</span>
          <div className="modal-status-indicator"></div>
        </div>
      }
      placement="right"
      width={400}
      onClose={onClose}
      open={visible}
      className="user-detail-drawer"
    >
      <div className="expanded-row-content">
        <div className="advanced-info">
          <div className="info-item">
            <span className="label">用户账号:</span>
            <span className="value">{user.account}</span>
          </div>
          <div className="info-item">
            <span className="label">用户昵称:</span>
            <span className="value">{user.name}</span>
          </div>
          <div className="info-item">
            <span className="label">手机号码:</span>
            <span className="value">{user.phone || '未设置'}</span>
          </div>
          <div className="info-item">
            <span className="label">邮箱地址:</span>
            <span className="value">{user.email || '未设置'}</span>
          </div>
          <div className="info-item">
            <span className="label">用户状态:</span>
            <span className="value">
              <span className={`status-tag ${user.status === 'enabled' ? 'enabled' : 'disabled'}`}>
                {user.status === 'enabled' ? '启用' : '停用'}
              </span>
            </span>
          </div>
          <div className="info-item">
            <span className="label">所属角色:</span>
            <span className="value">
              <span className="role-tag">
                {user.roleNames || user.roleName || '未分配'}
              </span>
            </span>
          </div>
          <div className="info-item">
            <span className="label">所属机构:</span>
            <span className="value">{user.orgName || '未分配'}</span>
          </div>
          <div className="info-item">
            <span className="label">最后登录:</span>
            <span className="value">{user.lastLoginTime || '从未登录'}</span>
          </div>
          <div className="info-item">
            <span className="label">创建时间:</span>
            <span className="value">{user.createdAt || '未知'}</span>
          </div>
          
          <div className="info-actions" style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #f0f0f0' }}>
            <Space>
              <Button
                type="primary"
                icon={<BankOutlined />}
                onClick={() => console.log('分配机构:', user.id)}
              >
                分配机构
              </Button>
              <Popconfirm
                title="确定要删除这个用户吗？"
                onConfirm={() => {
                  console.log('删除用户:', user.id)
                  onClose()
                }}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  danger
                  icon={<DeleteOutlined />}
                >
                  删除用户
                </Button>
              </Popconfirm>
            </Space>
          </div>
        </div>
      </div>
    </Drawer>
  )
}

const columns: TableColumn<User>[] = [
  {
    key: 'userInfo',
    title: '用户信息',
    dataIndex: 'account',
    width: 340,
    align: 'center',
    render: (_, record: User) => (
      <div className="user-info-cell">
        <div className="user-account">
          <span className="label">用户名:</span>
          <span className="value">{record.account}</span>
        </div>
        <div className="user-name">
          <span className="label">昵称:</span>
          <span className="value">{record.name}</span>
        </div>
        <div className="user-phone">
          <span className="label">电话:</span>
          <span className="value">{record.phone || '未设置'}</span>
        </div>
      </div>
    )
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 200,
    align: 'center',
    render: (status: string) => (
      <span className={`status-tag ${status === 'enabled' ? 'enabled' : 'disabled'}`}>
        {status === 'enabled' ? '启用' : '停用'}
      </span>
    )
  },
  {
    key: 'roleName',
    title: '角色',
    dataIndex: 'roleNames',
    width: 300,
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
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  const handleShowMore = (record: User) => {
    setSelectedUser(record)
    setDrawerVisible(true)
  }

  const handleCloseDrawer = () => {
    setDrawerVisible(false)
    setSelectedUser(null)
  }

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
      title="用户管理" 
      description="管理用户信息与角色、所属机构"
      headerActions={headerActions}
    >
      <SmartCrudPage<User>
        title=""
        endpoint="/core/admin"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        actionColumnWidth={180}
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
        customActionRender={(record: User, { onEdit }) => (
          <Space>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
            >
              编辑
            </Button>
            <Button
              type="link"
              size="small"
              icon={<MoreOutlined />}
              onClick={() => handleShowMore(record)}
            >
              更多
            </Button>
          </Space>
        )}
      />
      
      {/* 用户详情抽屉 */}
      <UserDetailDrawer
        visible={drawerVisible}
        onClose={handleCloseDrawer}
        user={selectedUser}
      />
    </AdminPageWrapper>
  )
}

export default UserListPage
