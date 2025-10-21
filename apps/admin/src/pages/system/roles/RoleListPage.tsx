/**
 * 角色管理页面
 * 对应demo项目的 core/role 功能
 * 实现角色管理、菜单权限分配、数据权限分配
 */

import React, { useState, useEffect, useCallback } from 'react'
import { SmartCrudPage, AdminPageWrapper, roleApi, menuApi } from '@shared'
import { Modal, Tree, Form, Select, Button, Space, Checkbox, message, Input, InputNumber, Popconfirm } from 'antd'
import { 
  SettingOutlined, 
  SafetyCertificateOutlined, 
  MenuOutlined,
  PlusOutlined,
  ReloadOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import type { DataNode } from 'antd/es/tree'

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
  const [menuTree, setMenuTree] = useState<DataNode[]>([])
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([])
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
  const [autoExpandParent, setAutoExpandParent] = useState(true)
  const [dataForm] = Form.useForm()
  const [refreshKey, setRefreshKey] = useState(0)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [form] = Form.useForm()

  // 加载完整的菜单树
  const loadFullMenuTree = async () => {
    try {
      // 获取完整的菜单树结构
      const response = await menuApi.tree()
      const data = Array.isArray(response) ? response : (response as any).data || []
      const treeData = convertToTreeData(data)
      setMenuTree(treeData)
    } catch (error) {
      message.error('加载菜单树失败')
    }
  }

  // 加载角色的菜单权限ID
  const loadRoleMenuIds = async (roleId: string | number) => {
    try {
      const response = await roleApi.menus({ id: roleId })
      // 处理API响应，从data对象中提取menuIds
      // 根据API返回的结构：{ data: { tid, code, menuIds: [...] } }
      const menuIds = (response as any)?.data?.menuIds || []
      // 将数字ID转换为字符串，以匹配Tree组件的key类型
      return menuIds.map((id: number | string) => String(id))
    } catch (error) {
      message.error('加载角色权限失败')
      return []
    }
  }

  // 转换菜单数据为Tree组件需要的格式
  const convertToTreeData = (data: any[]): DataNode[] => {
    return data.map(item => ({
      title: item.name || item.label || item.title,
      key: String(item.id || item.key), // 统一转换为字符串类型
      children: item.children ? convertToTreeData(item.children) : undefined
    }))
  }

  // 打开菜单权限分配弹窗
  const handleMenuPermission = async (record: Role) => {
    setSelectedRole(record)
    
    // 1. 先加载完整的菜单树
    await loadFullMenuTree()
    
    // 2. 再加载该角色已有的菜单权限ID
    const roleMenuIds = await loadRoleMenuIds(record.id)
    
    // 3. 设置已选中的菜单ID
    setCheckedKeys(roleMenuIds)
    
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

  // 提交菜单权限
  const handleMenuSubmit = async () => {
    try {
      await roleApi.assignPermissions(selectedRole!.id, checkedKeys as string[])
      message.success('菜单权限分配成功')
      setMenuModal(false)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      message.error('菜单权限分配失败')
    }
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

  // Tree组件事件处理
  const onCheck = (checkedKeys: any) => {
    setCheckedKeys(checkedKeys)
  }

  const onExpand = (expandedKeys: React.Key[]) => {
    setExpandedKeys(expandedKeys)
    setAutoExpandParent(false)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allKeys = getAllKeys(menuTree)
      setCheckedKeys(allKeys)
    } else {
      setCheckedKeys([])
    }
  }

  const getAllKeys = (data: DataNode[]): React.Key[] => {
    const keys: React.Key[] = []
    const traverse = (nodes: DataNode[]) => {
      nodes.forEach(node => {
        keys.push(node.key)
        if (node.children) {
          traverse(node.children)
        }
      })
    }
    traverse(data)
    return keys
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
    <Space size="small">
      <Button
        type="link"
        size="small"
        onClick={() => handleOpenModal(record)}
      >
        编辑
      </Button>
      <Popconfirm
        title="确定要删除这个角色吗？"
        onConfirm={() => handleDelete(record.id)}
        okText="确定"
        cancelText="取消"
      >
        <Button
          type="link"
          size="small"
          danger
        >
          删除
        </Button>
      </Popconfirm>
      <Button
        type="link"
        size="small"
        icon={<SafetyCertificateOutlined />}
        onClick={() => handleDataPermission(record)}
      >
        数据权限
      </Button>
    </Space>
  )

  // 页面头部操作按钮
  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => handleOpenModal()}
      >
        新增角色
      </Button>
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
      <Modal
        title="分配菜单权限"
        open={menuModal}
        onOk={handleMenuSubmit}
        onCancel={() => setMenuModal(false)}
        width={600}
        okText="确定"
        cancelText="取消"
      >
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Button size="small" onClick={() => setExpandedKeys(getAllKeys(menuTree))}>展开全部</Button>
            <Button size="small" onClick={() => setExpandedKeys([])}>折叠全部</Button>
            <Checkbox onChange={(e) => handleSelectAll(e.target.checked)}>全选</Checkbox>
          </Space>
        </div>
        <Tree
          checkable
          checkedKeys={checkedKeys}
          expandedKeys={expandedKeys}
          autoExpandParent={autoExpandParent}
          onCheck={onCheck}
          onExpand={onExpand}
          treeData={menuTree}
          height={400}
        />
      </Modal>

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
