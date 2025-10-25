/**
 * 产品管理页面
 * 对应demo项目的 iot/product 功能
 */

import React, { useState, useEffect } from 'react'
import { SmartCrudPage, AdminPageWrapper, productApi, userApi } from '@shared'
import { 
  Button, 
  Space, 
  Tag, 
  Badge, 
  Modal, 
  Drawer, 
  Descriptions, 
  Tabs, 
  Table, 
  Form,
  Input,
  InputNumber,
  Select,
  App,
  Switch,
  Divider,
  Popconfirm
} from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined,
  SettingOutlined,
  ApiOutlined,
  AppstoreOutlined,
  PoweroffOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  UserOutlined,
  CheckCircleOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import './style.scss'

interface Product extends BaseEntity {
  name: string
  code: string
  key?: string // 兼容旧字段
  type: 'gateway' | 'device'
  productTypeId?: string
  typeName?: string
  deviceType?: 'Gateway' | 'Direct' | 'Child'
  deviceTypeName?: string
  protocol: string
  protocolName?: string
  ctrlMode?: 'COMMON' | 'POINT' | 'BATCH'
  ctrlModeName?: string
  transportProtocol?: string
  transportProtocolName?: string
  gatewayName?: string
  deviceCount?: number
  status: 'enabled' | 'disabled'
  remark?: string
  attrs?: ModelAttribute[]
  createBy?: string | number  // 归属用户ID
  userName?: string            // 归属用户名称
}

interface ModelAttribute {
  id: string
  name: string
  field: string
  dataType: string
  attrType: 'R' | 'W' | 'RW'
  defaultValue?: string
  unit?: string
  resolver?: string
  accuracy?: number
  gain?: number
  ctrlStatus?: boolean
  origin?: 'Protocol' | 'Custom'
  remark?: string
}

// 产品详情抽屉组件
const ProductDetailDrawer: React.FC<{
  visible: boolean;
  onClose: () => void;
  product: Product | null;
  onConfigModel: (product: Product) => void;
  onSwitchStatus: (product: Product) => void;
  onAssignUser: (product: Product) => void;
  onDelete: (id: string | number) => void;
}> = ({ visible, onClose, product, onConfigModel, onSwitchStatus, onAssignUser, onDelete }) => {
  if (!product) return null;

  return (
    <Drawer
      title={
        <div>
          <span>{`产品详情 - ${product.name}`}</span>
          <div className="modal-status-indicator"></div>
        </div>
      }
      placement="right"
      width={480}
      onClose={onClose}
      open={visible}
      className="product-detail-drawer"
    >
      <div className="expanded-row-content">
        <div className="advanced-info">
          <div className="info-item">
            <span className="label">产品名称:</span>
            <span className="value">{product.name}</span>
          </div>
          <div className="info-item">
            <span className="label">产品代码:</span>
            <span className="value">
              <Tag color="blue">{product.code || '-'}</Tag>
            </span>
          </div>
          <div className="info-item">
            <span className="label">产品状态:</span>
            <span className="value">
              <span className={`status-tag ${product.status === 'enabled' ? 'enabled' : 'disabled'}`}>
                {product.status === 'enabled' ? '启用' : '停用'}
              </span>
            </span>
          </div>
          <div className="info-item">
            <span className="label">所属用户:</span>
            <span className="value">
              {product.userName ? (
                <Tag color="blue" icon={<UserOutlined />}>{product.userName}</Tag>
              ) : (
                <span style={{ color: '#999' }}>未分配</span>
              )}
            </span>
          </div>
          <div className="info-item">
            <span className="label">协议驱动:</span>
            <span className="value">{product.protocolName || '-'}</span>
          </div>
          <div className="info-item">
            <span className="label">产品类型:</span>
            <span className="value">{product.typeName || '-'}</span>
          </div>
          <div className="info-item">
            <span className="label">设备类型:</span>
            <span className="value">
              {(() => {
                const typeMap: Record<string, { color: string; text: string }> = {
                  Gateway: { color: 'purple', text: '边缘网关' },
                  Direct: { color: 'blue', text: '直连设备' },
                  Child: { color: 'green', text: '子设备' }
                }
                const config = typeMap[product.deviceTypeName || ''] || { color: 'default', text: product.deviceTypeName || '-' }
                return <Tag color={config.color}>{config.text}</Tag>
              })()}
            </span>
          </div>
          <div className="info-item">
            <span className="label">操作方式:</span>
            <span className="value">
              {(() => {
                const modeMap: Record<string, string> = {
                  COMMON: '通用控制',
                  POINT: '点位控制',
                  BATCH: '批量控制'
                }
                return modeMap[product.ctrlMode || ''] || product.ctrlMode || '-'
              })()}
            </span>
          </div>
          <div className="info-item">
            <span className="label">产品说明:</span>
            <span className="value">{product.remark || '无'}</span>
          </div>
          
          <div className="info-actions" style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #f0f0f0' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space split={<Divider type="vertical" />}>
                <PermissionButton
                  permission="products:status"
                  type="primary"
                  danger={product.status === 'enabled'}
                  icon={<PoweroffOutlined />}
                  style={product.status === 'disabled' ? { 
                    backgroundColor: '#52c41a', 
                    borderColor: '#52c41a'
                  } : undefined}
                  onClick={() => onSwitchStatus(product)}
                >
                  {product.status === 'enabled' ? '停用产品' : '启用产品'}
                </PermissionButton>
                <PermissionButton
                  permission="products:config"
                  type="primary"
                  icon={<SettingOutlined />}
                  onClick={() => onConfigModel(product)}
                >
                  配置物模型
                </PermissionButton>
              </Space>
              <Space split={<Divider type="vertical" />}>
                <PermissionButton
                  permission="products:assign"
                  icon={<UserOutlined />}
                  onClick={() => onAssignUser(product)}
                >
                  分配用户
                </PermissionButton>
                <PermissionWrapper permissions="products:delete">
                  <Popconfirm
                    title="确定要删除这个产品吗？"
                    // description="删除产品将同时删除该产品下的所有设备"
                    onConfirm={() => onDelete(product.id)}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                    >
                      删除产品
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

// 简化后的表格列配置
const columns: TableColumn<Product>[] = [
  {
    key: 'name',
    title: '产品名称',
    dataIndex: 'name',
    width: 200,
    render: (text: string) => (
      <span style={{ fontWeight: 500 }}>{text}</span>
    )
  },
  {
    key: 'code',
    title: '产品代码',
    dataIndex: 'code',
    width: 180,
    render: (text: string) => (
      <Tag color="blue">{text || '-'}</Tag>
    )
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 120,
    align: 'center',
    render: (status: string) => (
      <span className={`status-tag ${status === 'enabled' ? 'enabled' : 'disabled'}`}>
        {status === 'enabled' ? '启用' : '停用'}
      </span>
    )
  },
  {
    key: 'userName',
    title: '所属用户',
    dataIndex: 'userName',
    width: 150,
    render: (userName: string) => (
      userName ? (
        <Tag color="blue" icon={<UserOutlined />}>{userName}</Tag>
      ) : (
        <span style={{ color: '#999' }}>未分配</span>
      )
    )
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '产品名称',
    type: 'input',
    placeholder: '请输入产品名称'
  },
  {
    name: 'type',
    label: '产品类型',
    type: 'select',
    options: [
      { label: '网关产品', value: 'gateway' },
      { label: '设备产品', value: 'device' }
    ]
  }
]

// 表单字段配置（不包含归属用户，使用自定义渲染）
const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '产品名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入产品名称' }]
  },
  {
    name: 'code',
    label: '产品代码',
    type: 'input',
    required: true,
    disabledOnEdit: true, // 编辑时禁用
    rules: [{ required: true, message: '请输入产品代码' }]
  },
  {
    name: 'remark',
    label: '产品说明',
    type: 'input',
    required: false,
    rules: []
  },
]

const ProductListPage: React.FC = () => {
  const { modal, message } = App.useApp()
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [modelVisible, setModelVisible] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [assignUserVisible, setAssignUserVisible] = useState(false)
  const [activeTab, setActiveTab] = useState('attr')
  const [attrForm] = Form.useForm()
  const [refreshKey, setRefreshKey] = useState(0)
  const [triggerCreate, setTriggerCreate] = useState(0)
  const [userList, setUserList] = useState<any[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [userTotal, setUserTotal] = useState(0)
  const [userPage, setUserPage] = useState(1)
  const [userPageSize, setUserPageSize] = useState(10)
  const [userSearchText, setUserSearchText] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string | number | null>(null)

  // 显示更多详情
  const handleShowMore = (record: Product) => {
    setSelectedProduct(record)
    setDrawerVisible(true)
  }

  // 关闭详情抽屉
  const handleCloseDrawer = () => {
    setDrawerVisible(false)
    setSelectedProduct(null)
  }

  // 加载用户列表
  const loadUserList = async (page = 1, size = 10, searchText = '') => {
    try {
      setLoadingUsers(true)
      const params: any = { current: page, size }
      
      // 添加搜索条件（参考 UserListPage 的 buildParams）
      if (searchText) {
        params.name = searchText  // 搜索昵称
      }
      
      const response = await userApi.list(params)
      console.log('🔍 用户列表响应:', response)
      if (response.success && response.data) {
        const users = response.data.records || []
        console.log('✅ 用户数据:', users)
        console.log('✅ 第一个用户:', users[0])
        setUserList(users)
        setUserTotal(response.data.total || 0)
      }
    } catch (error) {
      console.error('加载用户列表失败:', error)
    } finally {
      setLoadingUsers(false)
    }
  }

  // 打开分配用户弹窗
  const handleAssignUser = (product: Product) => {
    setSelectedProduct(product)
    // 如果产品已有所属用户，预选该用户
    setSelectedUserId(product.createBy || null)
    setUserPage(1)
    setUserSearchText('')
    setAssignUserVisible(true)
    loadUserList(1, userPageSize, '') // 打开弹窗时加载用户列表
  }

  // 关闭分配用户弹窗
  const handleAssignUserClose = () => {
    setAssignUserVisible(false)
    setSelectedUserId(null)
    setUserSearchText('')
  }

  // 用户搜索
  const handleUserSearch = (value: string) => {
    setUserSearchText(value)
    setUserPage(1)
    loadUserList(1, userPageSize, value)
  }

  // 用户分页变化
  const handleUserPageChange = (page: number, size: number) => {
    setUserPage(page)
    setUserPageSize(size)
    loadUserList(page, size, userSearchText)
  }

  // 提交分配用户
  const handleAssignUserSubmit = async () => {
    try {
      if (!selectedProduct || !selectedUserId) {
        message.error('请选择归属用户')
        return
      }
      
      // 查找选中的用户信息
      const selectedUser = userList.find(user => user.id === selectedUserId)
      if (!selectedUser) {
        message.error('未找到选中的用户信息')
        return
      }
      
      // 使用更新接口，将用户信息更新到产品的 createBy 和 userName 字段
      await productApi.update({
        ...selectedProduct,
        createBy: selectedUser.id,
        userName: selectedUser.account
      })
      
      message.success('分配用户成功')
      
      // 更新选中产品的用户信息（用于详情抽屉显示）
      setSelectedProduct({
        ...selectedProduct,
        createBy: selectedUser.id,
        userName: selectedUser.account
      })
      
      setAssignUserVisible(false)
      setSelectedUserId(null)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      message.error('分配用户失败')
    }
  }

  // 切换产品状态
  const handleSwitchStatus = (record: Product) => {
    const newStatus = record.status === 'enabled' ? 'disabled' : 'enabled'
    const action = newStatus === 'enabled' ? '启用' : '停用'
    const isDanger = newStatus === 'disabled' // 停用是危险操作
    
    modal.confirm({
      title: `确认${action}产品`,
      content: `确定要${action}产品"${record.name}"吗？`,
      okText: action,
      okType: isDanger ? 'danger' : 'primary',
      onOk: async () => {
        try {
          await productApi.switchStatus(record.id, newStatus)
          message.success(`${action}成功`)
          
          // 更新选中产品的状态（如果详情抽屉打开）
          if (selectedProduct && selectedProduct.id === record.id) {
            setSelectedProduct({ ...selectedProduct, status: newStatus })
          }
          
          // 刷新列表
          setRefreshKey(prev => prev + 1)
        } catch (error) {
          message.error(`${action}失败`)
        }
      }
    })
  }

  // 物模型配置
  const handleModelConfig = (record: Product) => {
    setSelectedProduct(record)
    setModelVisible(true)
  }

  // 批量配置
  const handleBatchConfig = (record: Product) => {
    if (record.ctrlMode !== 'POINT' || record.deviceType === 'Gateway') {
      message.warning('该产品不支持批量配置')
      return
    }
    message.info('批量配置功能开发中')
  }

  // 保存物模型属性
  const handleSaveAttr = async () => {
    try {
      const values = await attrForm.validateFields()
      message.success('属性保存成功')
      attrForm.resetFields()
    } catch (error) {
      // 验证失败
    }
  }

  // 删除产品
  const handleDelete = async (id: string | number) => {
    try {
      // 调用删除API（传入id数组）
      await productApi.delete([id])
      message.success('删除成功')
      // 关闭抽屉
      setDrawerVisible(false)
      setSelectedProduct(null)
      // 刷新列表
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      console.error('删除产品失败:', error)
      message.error('删除失败')
    }
  }

  // 自定义操作列渲染：显示编辑和更多按钮
  const renderActions = (record: Product, { onEdit }: { onEdit: (record: Product) => void }) => (
    <Space split={<Divider type="vertical" />}>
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
  )

  // 刷新列表
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
    message.success('刷新成功')
  }

  // 打开新增弹窗
  const handleCreate = () => {
    setTriggerCreate(prev => prev + 1)
  }

  // 工具栏按钮
  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={handleCreate}
      >
        新增产品
      </Button>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
      >
        刷新
      </Button>
    </Space>
  )

  // 物模型属性列
  const attrColumns = [
    { title: '属性名称', dataIndex: 'name', key: 'name', width: 120 },
    { title: '属性字段', dataIndex: 'field', key: 'field', width: 120 },
    {
      title: '数据类型',
      dataIndex: 'dataType',
      key: 'dataType',
      width: 100,
      render: (text: string) => {
        const typeMap: Record<string, string> = {
          int: '整数',
          float: '浮点数',
          string: '字符串',
          bool: '布尔',
          json: 'JSON'
        }
        return typeMap[text] || text
      }
    },
    {
      title: '属性类型',
      dataIndex: 'attrType',
      key: 'attrType',
      width: 100,
      render: (text: string) => {
        const typeMap: Record<string, { color: string; text: string }> = {
          R: { color: 'blue', text: '只读' },
          W: { color: 'orange', text: '只写' },
          RW: { color: 'green', text: '读写' }
        }
        const config = typeMap[text] || { color: 'default', text: text }
        return <Tag color={config.color}>{config.text}</Tag>
      }
    },
    { title: '默认值', dataIndex: 'defaultValue', key: 'defaultValue', width: 100 },
    { title: '单位', dataIndex: 'unit', key: 'unit', width: 80 },
    {
      title: '控制属性',
      dataIndex: 'ctrlStatus',
      key: 'ctrlStatus',
      width: 100,
      render: (status: boolean, record: any) => (
        <Switch
          checked={status}
          disabled={record.attrType === 'R'}
          onChange={(checked) => {
            message.info(checked ? '已启用控制属性' : '已禁用控制属性')
          }}
        />
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: ModelAttribute) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            disabled={record.origin === 'Protocol'}
          >
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            danger
            icon={<DeleteOutlined />}
            disabled={record.origin === 'Protocol'}
          >
            删除
          </Button>
        </Space>
      )
    }
  ]

  return (
    <AdminPageWrapper 
      title="产品管理" 
      description="管理IoT产品类型、接入协议与设备关联"
      headerActions={headerActions}
    >
      <SmartCrudPage<Product>
        key={refreshKey}
        title=""
        endpoint="/iot/product"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        actionColumnWidth={160}
        renderActions={renderActions}
        triggerCreate={triggerCreate}
        permissions={{
          create: true,
          read: true,
          update: true,
          delete: false, // 删除功能在详情抽屉中
          export: false,
          import: false
        }}
        api={{
          list: productApi.list,
          create: (data: any) => {
            // 添加固定参数
            const createData = {
              ...data,
              deviceType: "Child",
              gatewayId: 11,
              parentId: 61,
              productTypeId: 63,
              protocolId: 13
            }
            
            return productApi.create(createData)
          },
          update: productApi.update, // 编辑时 SmartCrudPage 已自动合并原始记录
          delete: productApi.delete
        }}
      />

      {/* 产品详情抽屉 */}
      <ProductDetailDrawer
        visible={drawerVisible}
        onClose={handleCloseDrawer}
        product={selectedProduct}
        onConfigModel={handleModelConfig}
        onSwitchStatus={handleSwitchStatus}
        onAssignUser={handleAssignUser}
        onDelete={handleDelete}
      />

      {/* 物模型配置抽屉 */}
      <Drawer
        title={`物模型配置 - ${selectedProduct?.code || ''}`}
        placement="bottom"
        height="100%"
        open={modelVisible}
        onClose={() => setModelVisible(false)}
        extra={
          <span style={{ color: '#fc804a', fontSize: '13px' }}>
            所有修改将在重启产品后生效
          </span>
        }
      >
        {selectedProduct && (
          <div>
            <Descriptions bordered size="small" column={3}>
              <Descriptions.Item label="产品名称" span={1}>{selectedProduct.name}</Descriptions.Item>
              <Descriptions.Item label="产品代码" span={1}>{selectedProduct.code}</Descriptions.Item>
              <Descriptions.Item label="产品类型" span={1}>{selectedProduct.typeName || '-'}</Descriptions.Item>
              <Descriptions.Item label="设备类型" span={1}>{selectedProduct.deviceTypeName || '-'}</Descriptions.Item>
              <Descriptions.Item label="操作方式" span={1}>{selectedProduct.ctrlModeName || '-'}</Descriptions.Item>
              <Descriptions.Item label="绑定协议" span={1}>{selectedProduct.protocolName || '-'}</Descriptions.Item>
              <Descriptions.Item label="接入网关" span={1}>{selectedProduct.gatewayName || '-'}</Descriptions.Item>
              <Descriptions.Item label="传输协议" span={1}>{selectedProduct.transportProtocolName || '-'}</Descriptions.Item>
              <Descriptions.Item label="备注" span={1}>{selectedProduct.remark || '-'}</Descriptions.Item>
            </Descriptions>

            <Tabs 
              activeKey={activeTab} 
              onChange={setActiveTab} 
              style={{ marginTop: 16 }}
              items={[
                {
                  key: 'attr',
                  label: '属性模型',
                  children: (
                    <>
                      <div style={{ marginBottom: 16 }}>
                        <Form form={attrForm} layout="inline">
                          <Form.Item name="name" label="名称">
                            <Input placeholder="属性名称" />
                          </Form.Item>
                          <Form.Item name="field" label="字段">
                            <Input placeholder="属性字段" />
                          </Form.Item>
                          <Form.Item>
                            <Button type="primary" onClick={handleSaveAttr}>
                              新增属性
                            </Button>
                          </Form.Item>
                        </Form>
                      </div>
                      <Table
                        columns={attrColumns}
                        dataSource={selectedProduct.attrs || []}
                        size="small"
                        rowKey="field"
                        pagination={false}
                        scroll={{ x: 1000 }}
                      />
                    </>
                  )
                },
                {
                  key: 'func',
                  label: '功能协议',
                  children: (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                      功能协议配置开发中...
                    </div>
                  )
                },
                {
                  key: 'event',
                  label: '事件协议',
                  children: (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                      事件协议配置开发中...
                    </div>
                  )
                }
              ]}
            />
          </div>
        )}
      </Drawer>

      {/* 分配所属用户弹窗 */}
      <Modal
        title="分配所属用户"
        open={assignUserVisible}
        onOk={handleAssignUserSubmit}
        onCancel={handleAssignUserClose}
        width={800}
        zIndex={1001}
        destroyOnHidden
      >
        <div style={{ padding: '10px 0' }}>
          <Descriptions column={2} size="small" style={{ marginBottom: '20px' }}>
            <Descriptions.Item label="产品名称" span={1}>
              <strong>{selectedProduct?.name}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="产品代码" span={1}>
              {selectedProduct?.code}
            </Descriptions.Item>
            <Descriptions.Item label="当前所属用户" span={2}>
              {selectedProduct?.userName ? (
                <Tag color="blue">{selectedProduct.userName}</Tag>
              ) : (
                <span style={{ color: '#999' }}>未分配</span>
              )}
            </Descriptions.Item>
          </Descriptions>
          
          <Divider style={{ margin: '16px 0' }} />
          
          {/* 搜索框 */}
          <div style={{ marginBottom: '16px' }}>
            <Input.Search
              placeholder="搜索用户昵称"
              allowClear
              onSearch={handleUserSearch}
              style={{ width: '100%' }}
              enterButton
            />
          </div>
          
          {/* 用户表格 */}
          <Table
            rowKey="id"
            size="small"
            loading={loadingUsers}
            dataSource={userList}
            rowSelection={{
              type: 'radio',
              selectedRowKeys: selectedUserId ? [selectedUserId] : [],
              onChange: (selectedKeys) => {
                setSelectedUserId(selectedKeys[0] as string | number)
              }
            }}
            columns={[
              {
                title: '账号',
                dataIndex: 'account',
                key: 'account',
                width: 150
              },
              {
                title: '昵称',
                dataIndex: 'name',
                key: 'name',
                width: 150,
                render: (text) => text || '-'
              },
              {
                title: '手机号',
                dataIndex: 'phone',
                key: 'phone',
                width: 130,
                render: (text) => text || '-'
              },
              {
                title: '邮箱',
                dataIndex: 'email',
                key: 'email',
                ellipsis: true,
                render: (text) => text || '-'
              }
            ]}
            pagination={{
              current: userPage,
              pageSize: userPageSize,
              total: userTotal,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 个用户`,
              onChange: handleUserPageChange,
              onShowSizeChange: handleUserPageChange
            }}
            scroll={{ y: 300 }}
          />
          
          <div style={{ 
            marginTop: '16px',
            padding: '12px', 
            background: '#f0f5ff', 
            borderRadius: '4px',
            fontSize: '12px',
            color: '#666'
          }}>
            <UserOutlined style={{ marginRight: '6px', color: '#1890ff' }} />
            请在表格中选择一个用户作为此产品所属用户
          </div>
        </div>
      </Modal>
    </AdminPageWrapper>
  )
}

export default ProductListPage
