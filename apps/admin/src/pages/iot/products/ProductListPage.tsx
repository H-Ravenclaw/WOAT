/**
 * 产品管理页面
 * 对应demo项目的 iot/product 功能
 */

import React, { useState, useEffect } from 'react'
import { SmartCrudPage, AdminPageWrapper, productApi, userApi, modelAttrApi, modelApiConfig, protocolApi } from '@shared'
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
  Popconfirm,
  Row,
  Col,
  Radio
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
  CheckCircleOutlined,
  QuestionCircleOutlined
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

export function ProductListPage() {
  const { modal, message } = App.useApp()
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [modelVisible, setModelVisible] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [assignUserVisible, setAssignUserVisible] = useState(false)
  const [activeTab, setActiveTab] = useState('attr')
  const [attrForm] = Form.useForm()
  const [funcForm] = Form.useForm()
  const [eventForm] = Form.useForm()
  const [refreshKey, setRefreshKey] = useState(0)
  const [triggerCreate, setTriggerCreate] = useState(0)
  const [userList, setUserList] = useState<any[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [userTotal, setUserTotal] = useState(0)
  const [userPage, setUserPage] = useState(1)
  const [userPageSize, setUserPageSize] = useState(10)
  const [userSearchText, setUserSearchText] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string | number | null>(null)
  
  // 物模型相关状态
  const [attrList, setAttrList] = useState<any[]>([])
  const [attrModalVisible, setAttrModalVisible] = useState(false)
  const [attrEditData, setAttrEditData] = useState<any>(null)
  const [funcList, setFuncList] = useState<any[]>([])
  const [funcModalVisible, setFuncModalVisible] = useState(false)
  const [funcEditData, setFuncEditData] = useState<any>(null)
  const [eventList, setEventList] = useState<any[]>([])
  const [eventModalVisible, setEventModalVisible] = useState(false)
  const [eventEditData, setEventEditData] = useState<any>(null)
  const [resolverList, setResolverList] = useState<string[]>([])  
  const [protocolApis, setProtocolApis] = useState<any[]>([])
  const [funcConfigActiveKey, setFuncConfigActiveKey] = useState<'down' | 'up'>('down')
  const [eventConfigActiveKey, setEventConfigActiveKey] = useState<'down' | 'up'>('down')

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
  const handleModelConfig = async (record: Product) => {
    setSelectedProduct(record)
    setModelVisible(true)
    // 加载属性列表
    await loadAttrList(record.id)
    // 加载解析器列表
    await loadResolvers()
  }
  
  // 加载属性列表
  const loadAttrList = async (productId: string | number) => {
    try {
      const response = await modelAttrApi.list({ productId })
      const data = (response as any).data || response
      setAttrList(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('加载属性列表失败:', error)
      setAttrList([])
    }
  }
  
  // 加载解析器列表
  const loadResolvers = async () => {
    try {
      const response = await productApi.getResolvers()
      let data = (response as any).data || response
      // 如果是对象数组，提取value字段
      if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
        data = data.map((item: any) => item.value || item.label || item)
      }
      setResolverList(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('加载解析器列表失败:', error)
    }
  }
  
  // 加载功能列表
  const loadFuncList = async (productId: string | number) => {
    try {
      const response = await modelApiConfig.list({ productId, type: 'func', protocol: false })
      setFuncList(response.data?.records || [])
    } catch (error) {
      console.error('加载功能列表失败:', error)
      setFuncList([])
    }
  }
  
  // 加载事件列表
  const loadEventList = async (productId: string | number) => {
    try {
      const response = await modelApiConfig.list({ productId, type: 'event', protocol: false })
      setEventList(response.data?.records || [])
    } catch (error) {
      console.error('加载事件列表失败:', error)
      setEventList([])
    }
  }
  
  
  // 删除属性
  const handleDeleteAttr = async (id: string | number) => {
    try {
      await modelAttrApi.delete(id)
      message.success('删除成功')
      if (selectedProduct) {
        await loadAttrList(selectedProduct.id)
      }
    } catch (error) {
      message.error('删除失败')
    }
  }
  
  // 切换控制属性状态
  const handleToggleCtrlStatus = async (record: any) => {
    try {
      await modelAttrApi.setCtrlStatus(record.id, !record.ctrlStatus)
      message.success('操作成功')
      if (selectedProduct) {
        await loadAttrList(selectedProduct.id)
      }
    } catch (error) {
      message.error('操作失败')
    }
  }
  
  // Tab 切换
  const handleTabChange = async (key: string) => {
    setActiveTab(key)
    if (!selectedProduct) return
    
    if (key === 'func' && funcList.length === 0) {
      await loadFuncList(selectedProduct.id)
    } else if (key === 'event' && eventList.length === 0) {
      await loadEventList(selectedProduct.id)
    }
  }

  // 批量配置
  const handleBatchConfig = (record: Product) => {
    if (record.ctrlMode !== 'POINT' || record.deviceType === 'Gateway') {
      message.warning('该产品不支持批量配置')
      return
    }
    message.info('批量配置功能开发中')
  }

  // 添加属性
  const handleAddAttr = () => {
    attrForm.resetFields()
    setAttrEditData({ productId: selectedProduct?.id })
    setAttrModalVisible(true)
  }
  
  // 编辑属性
  const handleEditAttr = (record: any) => {
    attrForm.setFieldsValue(record)
    setAttrEditData(record)
    setAttrModalVisible(true)
  }
  
  // 保存属性（Modal 表单提交）
  const handleSaveAttrModal = async (values: any, keepOpen = false) => {
    try {
      const data = attrEditData?.id 
        ? { ...attrEditData, ...values }
        : { ...values, productId: selectedProduct?.id }
      
      const result = await (attrEditData?.id ? modelAttrApi.update(data) : modelAttrApi.create(data))
      message.success('保存成功')
      
      // 如果是新增且仅保存，更新attrEditData以便后续编辑
      if (!attrEditData?.id && keepOpen) {
        setAttrEditData(result || data)
      }
      
      if (!keepOpen) {
        setAttrModalVisible(false)
        attrForm.resetFields()
        setAttrEditData(null)
      }
      
      // 刷新列表
      if (selectedProduct) {
        await loadAttrList(selectedProduct.id)
      }
    } catch (error) {
      message.error('保存失败')
    }
  }
  
  // 功能模型相关处理函数
  const handleAddFunc = () => {
    setFuncEditData({ productId: selectedProduct?.id, type: 'func' })
    setFuncModalVisible(true)
  }
  
  const handleEditFunc = (record: any) => {
    setFuncEditData(record)
    setFuncModalVisible(true)
  }
  
  const handleDeleteFunc = async (id: string | number) => {
    try {
      await modelApiConfig.delete(id)
      message.success('删除成功')
      if (selectedProduct) {
        await loadFuncList(selectedProduct.id)
      }
    } catch (error) {
      message.error('删除失败')
    }
  }
  
  const handleSetFuncAsStatus = async (record: any) => {
    try {
      await modelApiConfig.setAsStatus(record.productId, record.code)
      message.success('设置成功')
      if (selectedProduct) {
        await loadFuncList(selectedProduct.id)
      }
    } catch (error) {
      message.error('设置失败')
    }
  }
  
  // 事件模型相关处理函数
  const handleAddEvent = () => {
    setEventEditData({ productId: selectedProduct?.id, type: 'event' })
    setEventModalVisible(true)
  }
  
  const handleEditEvent = (record: any) => {
    setEventEditData(record)
    setEventModalVisible(true)
  }
  
  const handleDeleteEvent = async (id: string | number) => {
    try {
      await modelApiConfig.delete(id)
      message.success('删除成功')
      if (selectedProduct) {
        await loadEventList(selectedProduct.id)
      }
    } catch (error) {
      message.error('删除失败')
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

  // 数据类型选项
  const dataTypeOptions = [
    { label: 'string(字符串)', value: 'string' },
    { label: 'boolean(布尔类型)', value: 'boolean' },
    { label: 'byte(字节)', value: 'byte' },
    { label: 'short(短整型)', value: 'short' },
    { label: 'int(整型)', value: 'int' },
    { label: 'long(长整型)', value: 'long' },
    { label: 'float(单精度)', value: 'float' },
    { label: 'double(双精度)', value: 'double' },
    { label: 'date(日期)', value: 'date' },
    { label: 'json(json类型)', value: 'json' },
  ]
  
  // 属性类型选项
  const attrTypeOptions = [
    { label: '读', value: 'R' },
    { label: '写', value: 'W' },
    { label: '读写', value: 'RW' },
  ]
  
  // 触发方式选项
  const triggerModeOptions = [
    { label: '主动触发', value: 'active' },
    { label: '被动触发', value: 'passive' },
  ]
  
  // 调试模式选项
  const debugOptions = [
    { label: '是', value: true },
    { label: '否', value: false },
  ]
  
  // 功能类型选项
  const funcTypeOptions = [
    { label: '读', value: 'R' },
    { label: '写', value: 'W' },
    { label: '读写', value: 'RW' },
  ]
  
  // 物模型属性列
  const attrColumns = [
    { title: '属性名称', dataIndex: 'name', key: 'name', width: 150 },
    { title: '属性字段', dataIndex: 'field', key: 'field', width: 150 },
    { 
      title: '数据类型', 
      dataIndex: 'dataType', 
      key: 'dataType', 
      width: 100,
      render: (text: string) => text || '-'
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
          onChange={() => handleToggleCtrlStatus(record)}
          size="small"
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
            onClick={() => handleEditAttr(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除此属性？"
            onConfirm={() => handleDeleteAttr(record.id)}
            disabled={record.origin === 'Protocol'}
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={record.origin === 'Protocol'}
            >
              删除
            </Button>
          </Popconfirm>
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
        zIndex={1001}
        push={false}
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
              onChange={handleTabChange} 
              style={{ marginTop: 16 }}
              items={[
                {
                  key: 'attr',
                  label: '属性模型',
                  children: (
                    <>
                      <div style={{ marginBottom: 16 }}>
                        <Space>
                          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddAttr}>
                            新增属性
                          </Button>
                          <Button onClick={() => loadAttrList(selectedProduct.id)}>
                            刷新
                          </Button>
                        </Space>
                      </div>
                      <Table
                        columns={attrColumns}
                        dataSource={attrList}
                        size="small"
                        rowKey="id"
                        pagination={false}
                        scroll={{ x: 1200 }}
                        loading={false}
                      />
                    </>
                  )
                },
                {
                  key: 'func',
                  label: '功能模型',
                  children: (
                    <>
                      <div style={{ marginBottom: 16 }}>
                        <Space>
                          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddFunc}>新增功能</Button>
                          <Button onClick={() => loadFuncList(selectedProduct.id)}>刷新</Button>
                        </Space>
                      </div>
                      <Table
                        columns={[
                          { title: '功能名称', dataIndex: 'name', width: 150 },
                          { title: '接口代码', dataIndex: 'code', width: 150 },
                          { title: '触发方式', dataIndex: 'triggerMode', width: 100 },
                          { title: '备注', dataIndex: 'remark', ellipsis: true },
                          { 
                            title: '操作', 
                            key: 'action', 
                            width: 200,
                            render: (_: any, record: any) => (
                              <Space size="small">
                                {record.triggerMode === 'passive' && record.funcType === 'W' && (
                                  <Popconfirm
                                    title="确认将此接口作为控制设备开/关等接口?"
                                    description="声明此接口将用于控制设备的开启、关闭等"
                                    onConfirm={() => handleSetFuncAsStatus(record)}
                                    disabled={record.asStatus}
                                  >
                                    <Button type="link" size="small" disabled={record.asStatus}>
                                      控制状态
                                    </Button>
                                  </Popconfirm>
                                )}
                                <Button type="link" size="small" onClick={() => handleEditFunc(record)}>编辑</Button>
                                <Popconfirm
                                  title="确认删除此功能？"
                                  onConfirm={() => handleDeleteFunc(record.id)}
                                >
                                  <Button type="link" size="small" danger>删除</Button>
                                </Popconfirm>
                              </Space>
                            )
                          }
                        ]}
                        dataSource={funcList}
                        size="small"
                        rowKey="id"
                        pagination={false}
                      />
                    </>
                  )
                },
                {
                  key: 'event',
                  label: '事件模型',
                  children: (
                    <>
                      <div style={{ marginBottom: 16 }}>
                        <Space>
                          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddEvent}>新增事件</Button>
                          <Button onClick={() => loadEventList(selectedProduct.id)}>刷新</Button>
                        </Space>
                      </div>
                      <Table
                        columns={[
                          { title: '事件名称', dataIndex: 'name', width: 150 },
                          { title: '接口代码', dataIndex: 'code', width: 150 },
                          { title: '触发方式', dataIndex: 'triggerMode', width: 100 },
                          { title: '备注', dataIndex: 'remark', ellipsis: true },
                          { 
                            title: '操作', 
                            key: 'action', 
                            width: 150,
                            render: (_: any, record: any) => (
                              <Space size="small">
                                <Button type="link" size="small" onClick={() => handleEditEvent(record)}>编辑</Button>
                                <Popconfirm
                                  title="确认删除此事件？"
                                  onConfirm={() => handleDeleteEvent(record.id)}
                                >
                                  <Button type="link" size="small" danger>删除</Button>
                                </Popconfirm>
                              </Space>
                            )
                          }
                        ]}
                        dataSource={eventList}
                        size="small"
                        rowKey="id"
                        pagination={false}
                      />
                    </>
                  )
                }
              ]}
            />
          </div>
        )}
      </Drawer>

      {/* 属性编辑 Modal */}
      <Modal
        title={attrEditData?.id ? '编辑物模型属性' : '新增物模型属性'}
        open={attrModalVisible}
        onCancel={() => {
          setAttrModalVisible(false)
          attrForm.resetFields()
          setAttrEditData(null)
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setAttrModalVisible(false)
            attrForm.resetFields()
            setAttrEditData(null)
          }}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={() => attrForm.submit()}>
            提交
          </Button>,
          <Button key="save" onClick={() => {
            attrForm.validateFields().then(async (values) => {
              await handleSaveAttrModal(values, true)
              // 不关闭窗口，仅保存
            })
          }}>
            仅保存 <QuestionCircleOutlined style={{ fontSize: '12px' }} title="数据只做保存, 不关闭窗口" />
          </Button>,
          <Button key="reset" onClick={() => attrForm.resetFields()}>
            重置
          </Button>
        ]}
        width={920}
        zIndex={1002}
      >
        <Form
          form={attrForm}
          layout="vertical"
          onFinish={handleSaveAttrModal}
          initialValues={{
            attrType: 'R',
            dataType: 'string',
            resolver: 'DEFAULT',
            accuracy: 2,
            sort: 0
          }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="name" label="属性名称" rules={[{ required: true, message: '请输入属性名称' }]}>
                <Input placeholder="请输入属性名称" maxLength={18} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="field" label="属性字段" rules={[{ required: true, message: '请输入属性字段' }]}>
                <Input placeholder="请输入属性字段" maxLength={36} disabled={!!attrEditData?.id} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="dataType" label="数据类型" rules={[{ required: true }]}>
                <Select placeholder="请选择数据类型" options={dataTypeOptions} />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="attrType" label="属性类型">
                <Radio.Group options={attrTypeOptions} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="unit" label="属性单位">
                <Input placeholder="如：℃、%RH" maxLength={18} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="resolver" label="值解析器" rules={[{ required: true }]}>
                <Select placeholder="请选择解析器">
                  {resolverList.map(resolver => (
                    <Select.Option key={resolver} value={resolver}>{resolver}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="accuracy" label="精度/增益">
                <InputNumber min={0} max={5} step={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="defaultValue" label="默认值" shouldUpdate>
                {() => {
                  const attrType = attrForm.getFieldValue('attrType')
                  return (
                    <Input 
                      placeholder="默认值" 
                      maxLength={430} 
                      disabled={attrType === 'R'}
                    />
                  )
                }}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="sort" label="排序">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="remark" label="属性备注">
                <Input.TextArea placeholder="属性说明" maxLength={64} rows={3} />
              </Form.Item>
            </Col>
          </Row>
          
          <Divider dashed>属性值配置(适用于枚举或者json类型)</Divider>
          
          {/* 属性字典配置区域 */}
          <div style={{ marginBottom: 16 }}>
            <Space>
              <Button 
                size="small" 
                onClick={() => message.info('保存属性后才能配置属性值')}
                disabled={!attrEditData?.id}
              >
                新增属性值
              </Button>
              {!attrEditData?.id && (
                <span style={{ color: 'rgba(168,168,168,0.44)', fontSize: '13px' }}>
                  先保存数据后才能新增
                </span>
              )}
            </Space>
          </div>
          
          {attrEditData?.id && (
            <Table
              columns={[
                { title: '名称', dataIndex: 'dictName', key: 'dictName', width: 150 },
                { title: '值', dataIndex: 'dictValue', key: 'dictValue', width: 150 },
                { title: '路径', dataIndex: 'path', key: 'path', width: 200 },
                { 
                  title: '操作', 
                  key: 'action',
                  width: 100,
                  render: () => (
                    <Space size="small">
                      <Button type="link" size="small">修改</Button>
                      <Button type="link" size="small" danger>删除</Button>
                    </Space>
                  )
                }
              ]}
              dataSource={[]}
              size="small"
              pagination={false}
            />
          )}
        </Form>
      </Modal>

      {/* 功能编辑 Modal */}
      <Modal
        title={funcEditData?.id ? '编辑功能' : '新增功能'}
        open={funcModalVisible}
        onCancel={() => {
          setFuncModalVisible(false)
          funcForm.resetFields()
          setFuncEditData(null)
        }}
        onOk={() => funcForm.submit()}
        width={920}
        zIndex={1002}
      >
        <Form
          form={funcForm}
          layout="vertical"
          onFinish={async (values) => {
            try {
              const data = funcEditData?.id
                ? { ...funcEditData, ...values }
                : { ...values, productId: selectedProduct?.id, type: 'func' }
              
              await (funcEditData?.id ? modelApiConfig.update(data) : modelApiConfig.create(data))
              message.success('保存成功')
              setFuncModalVisible(false)
              funcForm.resetFields()
              setFuncEditData(null)
              
              if (selectedProduct) {
                await loadFuncList(selectedProduct.id)
              }
            } catch (error) {
              message.error('保存失败')
            }
          }}
          initialValues={{
            triggerMode: 'passive',
            debug: false
          }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="name" label="功能名称" rules={[{ required: true, message: '请输入功能名称' }]}>
                <Input placeholder="请输入功能名称" maxLength={18} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="code" label="接口代码" rules={[{ required: true, message: '请输入接口代码' }]}>
                <Input placeholder="请输入接口代码" maxLength={64} disabled={!!funcEditData?.id} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="funcType" label="功能类型">
                <Radio.Group options={funcTypeOptions} />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="triggerMode" label="触发方式">
                <Radio.Group options={triggerModeOptions} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="debug" label="是否调试">
                <Radio.Group options={debugOptions} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="direct" label="协议指令">
                <Input placeholder="协议指令代码" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="remark" label="功能说明">
                <Input.TextArea placeholder="功能说明" maxLength={64} rows={3} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 事件编辑 Modal */}
      <Modal
        title={eventEditData?.id ? '编辑事件' : '新增事件'}
        open={eventModalVisible}
        onCancel={() => {
          setEventModalVisible(false)
          eventForm.resetFields()
          setEventEditData(null)
        }}
        onOk={() => eventForm.submit()}
        width={920}
        zIndex={1002}
      >
        <Form
          form={eventForm}
          layout="vertical"
          onFinish={async (values) => {
            try {
              const data = eventEditData?.id
                ? { ...eventEditData, ...values }
                : { ...values, productId: selectedProduct?.id, type: 'event' }
              
              await (eventEditData?.id ? modelApiConfig.update(data) : modelApiConfig.create(data))
              message.success('保存成功')
              setEventModalVisible(false)
              eventForm.resetFields()
              setEventEditData(null)
              
              if (selectedProduct) {
                await loadEventList(selectedProduct.id)
              }
            } catch (error) {
              message.error('保存失败')
            }
          }}
          initialValues={{
            triggerMode: 'passive',
            debug: false
          }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="name" label="事件名称" rules={[{ required: true, message: '请输入事件名称' }]}>
                <Input placeholder="请输入事件名称" maxLength={18} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="code" label="接口代码" rules={[{ required: true, message: '请输入接口代码' }]}>
                <Input placeholder="请输入接口代码" maxLength={64} disabled={!!eventEditData?.id} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="triggerMode" label="触发方式">
                <Radio.Group options={triggerModeOptions} disabled />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="debug" label="是否调试">
                <Radio.Group options={debugOptions} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="direct" label="协议指令">
                <Input placeholder="协议指令代码" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="remark" label="事件说明">
                <Input.TextArea placeholder="事件说明" maxLength={64} rows={3} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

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
