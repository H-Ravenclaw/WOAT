/**
 * 用户管理页面
 * 使用shared包的SmartCrudPage组件，展示配置驱动开发的威力
 */

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { SmartCrudPage, AdminPageWrapper, userApi, roleApi, orgApi } from '@shared'
import type { Role } from '@shared'
import { Button, Space, Popconfirm, Drawer, Modal, Form, Input, Select, TreeSelect, message, Divider } from 'antd'
import { 
  MoreOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  BankOutlined, 
  PlusOutlined, 
  ReloadOutlined,
  KeyOutlined,
  UserAddOutlined,
  TeamOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import './style.scss'

// ===================================
// 用户数据类型
// ===================================

interface User extends BaseEntity {
  account: string       // 用户名
  name: string          // 昵称
  phone?: string        // 电话号码
  status: 'enabled' | 'disabled'
  roleIds?: string[]    // 角色ID列表
  roleName?: string     // 角色名称
  roleNames?: string    // 角色名称列表
  orgId?: string        // 机构ID
  orgName?: string      // 机构名称
  email?: string        // 邮箱
  sex?: string          // 性别
  remark?: string       // 备注
  createdAt?: string
  createTime?: string   // 创建时间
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
  onResetPassword: (user: User) => void;
  onAssignOrg: (user: User) => void;
  onAssignRole: (user: User) => void;
  onDelete: (id: string | number) => void;
  roleMap: Record<string, string>;
}> = ({ visible, onClose, user, onResetPassword, onAssignOrg, onAssignRole, onDelete, roleMap }) => {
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
            <span className="label">性别:</span>
            <span className="value">{user.sex === '1' ? '男' : user.sex === '2' ? '女' : '保密'}</span>
          </div>
          <div className="info-item">
            <span className="label">所属角色:</span>
            <span className="value">
              {user.roleIds && user.roleIds.length > 0 ? (
                <Space size={4} wrap>
                  {user.roleIds.map(id => {
                    const roleName = roleMap[String(id)]
                    return roleName ? (
                      <span key={id} className="role-tag">
                        {roleName}
                      </span>
                    ) : null
                  })}
                </Space>
              ) : (
                <span className="role-tag">未分配</span>
              )}
            </span>
          </div>
          <div className="info-item">
            <span className="label">所属机构:</span>
            <span className="value">{user.orgName || '未分配'}</span>
          </div>
          <div className="info-item">
            <span className="label">备注:</span>
            <span className="value">{user.remark || '无'}</span>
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
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space split={<Divider type="vertical" />}>
                <PermissionButton
                  permission="users:assign-role"
                  icon={<BankOutlined />}
                  onClick={() => onAssignOrg(user)}
                >
                  分配机构
                </PermissionButton>
                <PermissionButton
                  permission="users:assign-role"
                  icon={<TeamOutlined />}
                  onClick={() => onAssignRole(user)}
                >
                  分配角色
                </PermissionButton>
              </Space>
              <Space split={<Divider type="vertical" />}>
                <PermissionButton
                  permission="users:reset-password"
                  type="primary"
                  icon={<KeyOutlined />}
                  onClick={() => onResetPassword(user)}
                >
                  重置密码
                </PermissionButton>
                <PermissionWrapper permissions="users:delete">
                  <Popconfirm
                    title="确定要删除这个用户吗？"
                    onConfirm={() => onDelete(user.id)}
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
                </PermissionWrapper>
              </Space>
            </Space>
          </div>
        </div>
      </div>
    </Drawer>
  )
}

// 将columns移到组件内部以使用roleMap
const getColumns = (roleMap: Record<string, string>): TableColumn<User>[] => [
  {
    key: 'userInfo',
    title: '用户信息',
    dataIndex: 'account',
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
    dataIndex: 'roleIds',
    align: 'center',
    render: (roleIds: (string | number)[] | undefined, record: User) => {
      // 根据roleIds获取对应的角色名称
      if (roleIds && roleIds.length > 0) {
        const roleNameList = roleIds
          .map(id => roleMap[String(id)])
          .filter(Boolean)
        if (roleNameList.length > 0) {
          return (
            <Space size={4} wrap>
              {roleNameList.map((roleName, index) => (
                <span key={index} className="role-tag">
                  {roleName}
                </span>
              ))}
            </Space>
          )
        }
      } else if (record.roleNames || record.roleName) {
        // 如果没有roleIds，但有roleNames或roleName字段，使用它们作为后备
        const roleNames = record.roleNames || record.roleName || ''
        const roleList = roleNames.split(/[,，]/).map(s => s.trim()).filter(Boolean)
        if (roleList.length > 0) {
          return (
            <Space size={4} wrap>
              {roleList.map((roleName, index) => (
                <span key={index} className="role-tag">
                  {roleName}
                </span>
              ))}
            </Space>
          )
        }
      }
      
      return <span className="role-tag">未分配</span>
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

// 将searchFields移到组件内部以使用orgTreeData
const getSearchFields = (orgTreeData: any[]): SearchFieldConfig[] => [
  {
    name: 'phone',
    label: '电话号码',
    type: 'input',
    placeholder: '请输入电话号码'
  },
  {
    name: 'orgId', 
    label: '机构',
    type: 'treeSelect',
    placeholder: '请选择机构',
    treeData: orgTreeData,
    labelField: 'name', 
    valueField: 'id'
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

// 将formFields移到组件内部以使用roleList
const getFormFields = (roleList: Role[]): FormFieldConfig[] => [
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
    name: 'password',
    label: '登录密码',
    type: 'password',
    placeholder: '请输入登录密码',
    rules: [
      { required: true, message: '新用户必须设置密码', whitespace: true },
      { min: 6, message: '密码最少6位' }
    ]
  },
  {
    name: 'orgId',
    label: '所属机构',
    type: 'treeSelect',
    required: true,
    placeholder: '请选择机构',
    url: '/core/org/parent',
    labelField: 'name',
    valueField: 'id',
    rules: [
      { required: true, message: '请选择所属机构' }
    ]
  },
  {
    name: 'roleIds',
    label: '用户角色',
    type: 'select',
    mode: 'multiple',
    required: true,
    placeholder: '请选择角色（可多选）',
    options: roleList.map(role => ({
      label: role.name,
      value: String(role.id)
    })),
    rules: [
      { required: true, message: '请至少选择一个角色' }
    ]
  },
  {
    name: 'sex',
    label: '性别',
    type: 'select',
    options: [
      { label: '男', value: '1' },
      { label: '女', value: '2' },
      { label: '保密', value: '3' }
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
  },
  {
    name: 'remark',
    label: '备注',
    type: 'textarea',
    placeholder: '请输入备注信息',
    rules: [
      { max: 256, message: '备注不能超过256个字符' }
    ]
  }
]

// ===================================
// 页面组件 (仅需配置，无需编写CRUD逻辑!)
// ===================================

const UserListPage: React.FC = () => {
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [passwordModal, setPasswordModal] = useState(false)
  const [orgModal, setOrgModal] = useState(false)
  const [roleModal, setRoleModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [passwordForm] = Form.useForm()
  const [orgForm] = Form.useForm()
  const [roleForm] = Form.useForm()
  const [refreshKey, setRefreshKey] = useState(0)
  const [roleList, setRoleList] = useState<Role[]>([])
  const [roleMap, setRoleMap] = useState<Record<string, string>>({})
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [createForm] = Form.useForm()
  const [editForm] = Form.useForm()
  const [orgTreeData, setOrgTreeData] = useState<any[]>([])

  // 获取角色列表
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await roleApi.getAll()
        const roles: Role[] = response.data || response
        setRoleList(roles)
        // 创建角色ID到名称的映射
        const map: Record<string, string> = {}
        roles.forEach((role) => {
          map[String(role.id)] = role.name
        })
        setRoleMap(map)
      } catch (error) {
        console.error('获取角色列表失败:', error)
      }
    }
    fetchRoles()
  }, [refreshKey])

  // 获取机构树数据
  useEffect(() => {
    const fetchOrgTree = async () => {
      try {
        const response = await orgApi.tree()
        const orgData = response.data || response
        setOrgTreeData(orgData)
      } catch (error) {
        console.error('获取机构树失败:', error)
      }
    }
    fetchOrgTree()
  }, [])

  // 递归查找机构
  const findOrgById = (orgId: string | number, orgList: any[]): any => {
    for (const org of orgList) {
      if (org.id === orgId || String(org.id) === String(orgId)) {
        return org
      }
      if (org.children && org.children.length > 0) {
        const found = findOrgById(orgId, org.children)
        if (found) return found
      }
    }
    return null
  }

  const handleShowMore = (record: User) => {
    setSelectedUser(record)
    setDrawerVisible(true)
  }

  const handleCloseDrawer = () => {
    setDrawerVisible(false)
    setSelectedUser(null)
  }

  // 重置密码
  const handleResetPassword = (user: User) => {
    setEditingUser(user)
    setPasswordModal(true)
    passwordForm.resetFields()
  }

  // 分配机构
  const handleAssignOrg = (user: User) => {
    setEditingUser(user)
    setOrgModal(true)
    orgForm.setFieldsValue({ orgId: user.orgId })
  }

  // 分配角色
  const handleAssignRole = (user: User) => {
    setEditingUser(user)
    setRoleModal(true)
    // 将 roleIds 转换为字符串数组，以匹配 Select 组件的 value 类型
    roleForm.setFieldsValue({ 
      roleIds: user.roleIds?.map(id => String(id)) 
    })
  }

  // 删除用户
  const handleDelete = async (id: string | number) => {
    try {
      await userApi.delete(id)
      message.success('删除成功')
      handleCloseDrawer()
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      message.error('删除失败')
    }
  }

  // 提交密码重置
  const handlePasswordSubmit = async () => {
    try {
      const values = await passwordForm.validateFields()
      await userApi.resetPassword(editingUser!.id, values.password)
      message.success('密码重置成功')
      setPasswordModal(false)
      passwordForm.resetFields()
    } catch (error) {
      message.error('密码重置失败')
    }
  }

  // 提交机构分配
  const handleOrgSubmit = async () => {
    try {
      const values = await orgForm.validateFields()
      await userApi.update({ id: editingUser!.id, orgId: values.orgId })
      message.success('机构分配成功')
      setOrgModal(false)
      orgForm.resetFields()
      setEditingUser(null)
      // 更新 selectedUser 的机构信息
      if (selectedUser && selectedUser.id === editingUser!.id) {
        const selectedOrg = findOrgById(values.orgId, orgTreeData)
        setSelectedUser({ 
          ...selectedUser, 
          orgId: values.orgId,
          orgName: selectedOrg?.name || ''
        })
      }
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      message.error('机构分配失败')
    }
  }

  // 提交角色分配
  const handleRoleSubmit = async () => {
    try {
      const values = await roleForm.validateFields()
      await userApi.update({ id: editingUser!.id, roleIds: values.roleIds })
      message.success('角色分配成功')
      setRoleModal(false)
      roleForm.resetFields()
      setEditingUser(null)
      // 更新 selectedUser 的角色信息
      if (selectedUser && selectedUser.id === editingUser!.id) {
        setSelectedUser({ 
          ...selectedUser, 
          roleIds: values.roleIds
        })
      }
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      message.error('角色分配失败')
    }
  }

  // 刷新列表
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
    message.success('刷新成功')
  }

  // 打开新增用户弹窗
  const handleCreate = () => {
    createForm.resetFields()
    // 设置默认值
    createForm.setFieldsValue({
      status: 'enabled',
      sex: '3' // 性别默认为保密
    })
    setCreateModalVisible(true)
  }

  // 提交新增用户
  const handleCreateSubmit = async () => {
    try {
      const values = await createForm.validateFields()
      // 确保邮箱和备注字段存在，未填写时为 null
      const submitData = {
        ...values,
        email: values.email || null,
        remark: values.remark || null
      }
      await userApi.create(submitData)
      message.success('新增用户成功')
      setCreateModalVisible(false)
      createForm.resetFields()
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      console.error('新增用户失败:', error)
      message.error('新增用户失败')
    }
  }

  // 打开编辑用户弹窗
  const handleEdit = (user: User) => {
    setCurrentUser(user)
    // 填充表单数据
    editForm.setFieldsValue({
      ...user,
      roleIds: user.roleIds?.map(id => String(id))
    })
    setEditModalVisible(true)
  }

  // 提交编辑用户
  const handleEditSubmit = async () => {
    try {
      const values = await editForm.validateFields()
      await userApi.update({ ...values, id: currentUser!.id })
      message.success('编辑用户成功')
      setEditModalVisible(false)
      setCurrentUser(null)
      editForm.resetFields()
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      console.error('编辑用户失败:', error)
      message.error('编辑用户失败')
    }
  }

  // 页面头部操作按钮
  const headerActions = (
    <Space>
      <PermissionButton
        permission="users:add"
        type="primary"
        icon={<UserAddOutlined />}
        onClick={handleCreate}
      >
        新增用户
      </PermissionButton>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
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
        key={refreshKey}
        title=""
        endpoint="/core/admin"
        columns={getColumns(roleMap)}
        searchFields={getSearchFields(orgTreeData)}
        formFields={getFormFields(roleList)}
        actionColumnWidth={180}
        toolbar={false}
        permissions={{
          create: false, // 使用自定义新增功能
          read: true,
          update: false, // 使用自定义编辑功能
          delete: false, // 使用自定义删除功能
          export: true,
          import: true
        }}
        crudOptions={{
          buildParams: params => (
            { name: "", ...params }
          )
        }}
        customActionRender={(record: User) => (
          <Space split={<Divider type="vertical" />}>
            <PermissionButton
              permission="users:edit"
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </PermissionButton>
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
        onResetPassword={handleResetPassword}
        onAssignOrg={handleAssignOrg}
        onAssignRole={handleAssignRole}
        onDelete={handleDelete}
        roleMap={roleMap}
      />

      {/* 重置密码弹窗 */}
      <Modal
        title="重置密码"
        open={passwordModal}
        onOk={handlePasswordSubmit}
        onCancel={() => setPasswordModal(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={passwordForm}
          layout="vertical"
        >
          <Form.Item
            name="password"
            label="新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '密码最少6位' }
            ]}
          >
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="确认密码"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('两次密码不一致'))
                }
              })
            ]}
          >
            <Input.Password placeholder="请再次输入密码" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 分配机构弹窗 */}
      <Modal
        title="分配机构"
        open={orgModal}
        onOk={handleOrgSubmit}
        onCancel={() => setOrgModal(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={orgForm}
          layout="vertical"
        >
          <Form.Item
            name="orgId"
            label="所属机构"
            rules={[
              { required: true, message: '请选择机构' }
            ]}
          >
            <TreeSelect
              placeholder="请选择机构"
              allowClear
              treeDefaultExpandAll
              treeData={orgTreeData}
              fieldNames={{ label: 'name', value: 'id', children: 'children' }}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 分配角色弹窗 */}
      <Modal
        title="分配角色"
        open={roleModal}
        onOk={handleRoleSubmit}
        onCancel={() => setRoleModal(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={roleForm}
          layout="vertical"
        >
          <Form.Item
            name="roleIds"
            label="用户角色"
            rules={[
              { required: true, message: '请选择角色' }
            ]}
          >
            <Select
              mode="multiple"
              placeholder="请选择角色（可多选）"
              allowClear
            >
              {roleList.map(role => (
                <Select.Option key={role.id} value={String(role.id)}>
                  {role.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 新增用户弹窗 */}
      <Modal
        title="新增用户"
        open={createModalVisible}
        onOk={handleCreateSubmit}
        onCancel={() => {
          setCreateModalVisible(false)
          createForm.resetFields()
        }}
        okText="确定"
        cancelText="取消"
        width={600}
        destroyOnHidden
      >
        <Form
          form={createForm}
          layout="vertical"
        >
          {getFormFields(roleList).map(field => (
            <Form.Item
              key={field.name}
              name={field.name}
              label={field.label}
              rules={field.rules}
              required={field.required}
            >
              {field.type === 'input' && <Input placeholder={field.placeholder} />}
              {field.type === 'password' && <Input.Password placeholder={field.placeholder} />}
              {field.type === 'textarea' && <Input.TextArea placeholder={field.placeholder} rows={4} />}
              {field.type === 'select' && field.mode === 'multiple' ? (
                <Select
                  mode="multiple"
                  placeholder={field.placeholder}
                  options={field.options}
                  allowClear
                />
              ) : field.type === 'select' ? (
                <Select
                  placeholder={field.placeholder}
                  options={field.options}
                  allowClear
                />
              ) : null}
              {field.type === 'treeSelect' && (
                <TreeSelect
                  placeholder={field.placeholder}
                  allowClear
                  treeDefaultExpandAll
                  treeData={orgTreeData}
                  fieldNames={{ label: 'name', value: 'id', children: 'children' }}
                />
              )}
            </Form.Item>
          ))}
        </Form>
      </Modal>

      {/* 编辑用户弹窗 */}
      <Modal
        title="编辑用户"
        open={editModalVisible}
        onOk={handleEditSubmit}
        onCancel={() => {
          setEditModalVisible(false)
          setCurrentUser(null)
          editForm.resetFields()
        }}
        okText="确定"
        cancelText="取消"
        width={600}
        destroyOnHidden
      >
        <Form
          form={editForm}
          layout="vertical"
        >
          {getFormFields(roleList).filter(field => field.name !== 'password').map(field => (
            <Form.Item
              key={field.name}
              name={field.name}
              label={field.label}
              rules={field.name === 'password' ? [] : field.rules}
              required={field.name === 'password' ? false : field.required}
            >
              {field.type === 'input' && <Input placeholder={field.placeholder} disabled={field.name === 'account'} />}
              {field.type === 'password' && <Input.Password placeholder={field.placeholder} />}
              {field.type === 'textarea' && <Input.TextArea placeholder={field.placeholder} rows={4} />}
              {field.type === 'select' && field.mode === 'multiple' ? (
                <Select
                  mode="multiple"
                  placeholder={field.placeholder}
                  options={field.options}
                  allowClear
                />
              ) : field.type === 'select' ? (
                <Select
                  placeholder={field.placeholder}
                  options={field.options}
                  allowClear
                />
              ) : null}
              {field.type === 'treeSelect' && (
                <TreeSelect
                  placeholder={field.placeholder}
                  allowClear
                  treeDefaultExpandAll
                  treeData={orgTreeData}
                  fieldNames={{ label: 'name', value: 'id', children: 'children' }}
                />
              )}
            </Form.Item>
          ))}
        </Form>
      </Modal>
    </AdminPageWrapper>
  )
}

export default UserListPage
