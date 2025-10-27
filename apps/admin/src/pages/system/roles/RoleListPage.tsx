/**
 * 角色管理页面
 * 对应demo项目的 core/role 功能
 * 实现角色管理、菜单权限分配、数据权限分配
 */

import React, { useState, useEffect, useCallback } from 'react'
import { SmartCrudPage, AdminPageWrapper, roleApi } from '@shared'
import { Modal, Form, Select, Button, Space, message, Input, InputNumber, Popconfirm, Divider } from 'antd'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import { 
  SettingOutlined, 
  SafetyCertificateOutlined, 
  MenuOutlined,
  PlusOutlined,
  ReloadOutlined,
  DeleteOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import { MenuPermissionModal } from '@/components/MenuPermissionModal'
import './style.scss'

interface Role extends BaseEntity {
  name: string
  code: string
  description?: string
  status: 'enabled' | 'disabled'
  sort: number
  menuIds?: string[]      // 菜单权限ID列表
  dataScope?: string      // 数据权限范围
  remark?: string         // 备注
}

// 数据权限范围选项
const dataScopeOptions = [
  { label: '全部数据权限', value: '1' },
  { label: '自定义数据权限', value: '2' },
  { label: '本部门数据权限', value: '3' },
  { label: '本部门及以下数据权限', value: '4' },
  { label: '仅本人数据权限', value: '5' }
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
]

const RoleListPage: React.FC = () => {
  const [menuModal, setMenuModal] = useState(false)
  const [dataModal, setDataModal] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [dataForm] = Form.useForm()
  const [refreshKey, setRefreshKey] = useState(0)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [form] = Form.useForm()

  // 打开菜单权限分配弹窗
  const handleMenuPermission = (record: Role) => {
    setSelectedRole(record)
    setMenuModal(true)
  }

  // 打开数据权限分配弹窗
  const handleDataPermission = (record: Role) => {
    setSelectedRole(record)
    dataForm.setFieldsValue({
      dataScope: record.dataScope || '5'
    })
    setDataModal(true)
  }

  // 提交数据权限
  const handleDataSubmit = async () => {
    try {
      const values = await dataForm.validateFields()
      await roleApi.update({
        id: selectedRole!.id,
        dataScope: values.dataScope
      })
      message.success('数据权限设置成功')
      setDataModal(false)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      message.error('数据权限设置失败')
    }
  }

  // 菜单权限分配成功回调
  const handleMenuPermissionSuccess = () => {
    setMenuModal(false)
    setRefreshKey(prev => prev + 1)
  }

  // 刷新列表
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
    message.success('刷新成功')
  }

  // 打开新增/编辑弹窗
  const handleOpenModal = (role?: Role) => {
    setEditingRole(role || null)
    if (role) {
      form.setFieldsValue(role)
    } else {
      form.resetFields()
      form.setFieldsValue({ status: 'enabled' })
    }
    setModalVisible(true)
  }

  // 提交表单
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingRole) {
        await roleApi.update({ ...values, id: editingRole.id })
        message.success('更新成功')
      } else {
        await roleApi.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      setEditingRole(null)
      form.resetFields()
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      console.error('保存失败:', error)
      message.error('保存失败')
    }
  }

  // 删除角色
  const handleDelete = async (id: string | number) => {
    try {
      await roleApi.delete(id)
      message.success('删除成功')
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      message.error('删除失败')
    }
  }

  // 自定义操作按钮
  const renderActions = (record: Role) => (
    <Space size="small" split={<Divider type="vertical" />}>
      <PermissionButton
        permission="roles:edit"
        type="link"
        size="small"
        onClick={() => handleOpenModal(record)}
      >
        编辑
      </PermissionButton>
      <PermissionWrapper permissions="roles:delete">
        <Popconfirm
          title="确定要删除这个角色吗？"
          onConfirm={() => handleDelete(record.id)}
          okText="确定"
          cancelText="取消"
        >
          <Button
            type="default"
            size="small"
            danger
            icon={<DeleteOutlined />}
          />
        </Popconfirm>
      </PermissionWrapper>
    </Space>
  )

  // 页面头部操作按钮
  const headerActions = (
    <Space>
      <PermissionButton
        permission="roles:add"
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => handleOpenModal()}
      >
        新增角色
      </PermissionButton>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
      >
        刷新
      </Button>
    </Space>
  )

  // 表格列定义
  const columns: TableColumn<Role>[] = [
    {
      key: 'name',
      title: '角色名称',
      dataIndex: 'name',
      align: 'center',
    },
    {
      key: 'sort',
      title: '排序',
      dataIndex: 'sort',
      align: 'center',
    },
    {
      key: 'status',
      title: '状态',
      dataIndex: 'status',
      align: 'center',
      render: (status: string) => (
        <span className={`status-tag ${status === 'enabled' ? 'enabled' : 'disabled'}`}>
          {status === 'enabled' ? '启用' : '禁用'}
        </span>
      )
    },
    {
      key: 'permissions',
      title: '分配权限',
      align: 'center',
      render: (_: any, record: Role) => (
        <Space size="small">
          <PermissionButton
            permission="roles:assign-menu"
            type="link"
            icon={<MenuOutlined />}
            onClick={() => handleMenuPermission(record)}
          >
            菜单权限
          </PermissionButton>
          <PermissionButton
            permission="roles:assign-data"
            type="link"
            icon={<SafetyCertificateOutlined />}
            onClick={() => handleDataPermission(record)}
          >
            数据权限
          </PermissionButton>
        </Space>
      )
    },
  ]

  return (
    <AdminPageWrapper 
      title="角色管理" 
      description="系统角色配置与权限管理控制台"
      headerActions={headerActions}
    >

      <SmartCrudPage<Role>
        key={refreshKey}
        title=""
        endpoint="/core/role"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        renderActions={renderActions}
        toolbar={false}
        permissions={{
          create: false,  // 使用自定义新增
          read: true,
          update: false,  // 使用自定义编辑
          delete: false   // 使用自定义删除
        }}
      />

      {/* 新增/编辑角色弹窗 */}
      <Modal
        title={editingRole ? '编辑角色' : '新增角色'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false)
          setEditingRole(null)
          form.resetFields()
        }}
        okText="确定"
        cancelText="取消"
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="name"
            label="角色名称"
            rules={[{ required: true, message: '请输入角色名称' }]}
          >
            <Input placeholder="请输入角色名称" />
          </Form.Item>
          <Form.Item
            name="sort"
            label="排序号"
          >
            <InputNumber placeholder="请输入排序号" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select
              placeholder="请选择状态"
              options={[
                { label: '启用', value: 'enabled' },
                { label: '禁用', value: 'disabled' }
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 菜单权限分配弹窗 */}
      <MenuPermissionModal
        visible={menuModal}
        roleId={selectedRole?.id || null}
        onClose={() => setMenuModal(false)}
        onSuccess={handleMenuPermissionSuccess}
      />

      {/* 数据权限分配弹窗 */}
      <Modal
        title="设置数据权限"
        open={dataModal}
        onOk={handleDataSubmit}
        onCancel={() => setDataModal(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={dataForm}
          layout="vertical"
        >
          <Form.Item
            name="dataScope"
            label="数据权限范围"
            rules={[{ required: true, message: '请选择数据权限范围' }]}
          >
            <Select
              options={dataScopeOptions}
              placeholder="请选择数据权限范围"
            />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageWrapper>
  )
}

export default RoleListPage
