/**
 * DTU设备管理页面 - 卡片式视图
 * 采用 产品 → 网关 → 设备 的卡片嵌套展示
 */

import React, { useState, useEffect } from 'react'
import { 
  AdminPageWrapper, 
  deviceApi, 
  productApi, 
  dtuApi,
  useProductOptions,
  useDeviceGroupOptions,
  AssignUserModal,
  useHistoryRecordsController,
  HistoryRecordsModal,
  iotService
} from '@shared'
import { 
  Card, 
  Row, 
  Col, 
  Badge, 
  Tag, 
  Space, 
  Button, 
  Statistic, 
  Progress,
  Avatar,
  Tooltip,
  Empty,
  Spin,
  Input,
  Select,
  Collapse,
  App,
  Modal,
  Form,
  TreeSelect,
  Popconfirm
} from 'antd'
import { 
  AppstoreOutlined,
  ClusterOutlined,
  ApiOutlined,
  ReloadOutlined,
  UserOutlined,
  SignalFilled,
  ThunderboltOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  FilterOutlined,
  EyeOutlined,
  MoreOutlined,
  UpOutlined,
  ShrinkOutlined,
  ArrowsAltOutlined,
  FolderOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  HistoryOutlined
} from '@ant-design/icons'
import { DeviceDetailDrawer } from '../components/DeviceBase'
import type { BaseDevice } from '../components/DeviceBase/types'
import './card-style.scss'

interface Product {
  id: string | number
  name: string
  code: string
  totalDevices: number
  onlineDevices: number
  gateways: Gateway[]
}

interface Gateway {
  id: string | number
  name: string
  status: 'online' | 'offline'
  deviceCount: number
  devices: Device[]
}

interface Device {
  id: string | number
  uid?: string | number  // 设备唯一标识，用于历史记录查询
  name: string
  deviceSn: string
  status: 'online' | 'offline'
  signalStrength: number
  userName?: string
  switchTime?: string
  address?: string
  productName?: string
  gatewayName?: string
  deviceGroupId?: string | number
  deviceGroupName?: string
  deviceTypeId?: string | number
  deviceTypeName?: string
  pname?: string  // 父设备名称（网关名称）
}

const DtuDeviceCardPage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [expandedProducts, setExpandedProducts] = useState<string[]>([])
  const [showBackToTop, setShowBackToTop] = useState(false)
  const [statistics, setStatistics] = useState({
    totalDevices: 0,
    onlineDevices: 0,
    totalProducts: 0,
    totalGateways: 0
  })
  
  // 详情和编辑相关状态
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedDevice, setSelectedDevice] = useState<BaseDevice | null>(null)
  const [modalVisible, setModalVisible] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [assignUserVisible, setAssignUserVisible] = useState(false)
  const [form] = Form.useForm()
  
  // 获取产品选项（Child类型 - DTU设备的产品类型）
  const { productOptions, loading: productsLoading } = useProductOptions({ deviceType: 'Child' })
  
  // 获取设备分组选项
  const { groupOptions, loading: groupsLoading } = useDeviceGroupOptions()
  
  // 获取DTU网关选项
  const [gatewayOptions, setGatewayOptions] = useState<any[]>([])
  const [gatewaysLoading, setGatewaysLoading] = useState(false)
  
  // 历史记录相关状态
  const [historyDeviceUid, setHistoryDeviceUid] = useState<string>('')
  const [historyDeviceKeyPoint, setHistoryDeviceKeyPoint] = useState<string>('')
  const [historyDeviceName, setHistoryDeviceName] = useState<string>('')
  const [shouldOpenHistory, setShouldOpenHistory] = useState(false)
  
  // 历史记录控制器
  const historyController = useHistoryRecordsController({
    uid: historyDeviceUid,
    keyPoint: historyDeviceKeyPoint,
    defaultRangeHours: 24,
    onError: (e) => {
      console.error('历史记录加载失败:', e)
      message.error('历史记录加载失败')
    }
  })
  
  // 监听历史记录参数变化，自动打开 Modal
  useEffect(() => {
    if (shouldOpenHistory && historyDeviceUid && historyDeviceKeyPoint) {
      historyController.actions.open()
      setShouldOpenHistory(false)
    }
  }, [shouldOpenHistory, historyDeviceUid, historyDeviceKeyPoint, historyDeviceName, historyController.actions])

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      // 1. 加载 Gateway 类型产品（网关产品）
      const gatewayProductsRes = await productApi.listByType('Gateway')
      
      // 2. 加载 Child 类型产品（子设备产品）
      const childProductsRes = await productApi.listByType('Child')
      
      // 3. 加载所有设备（包括网关设备和子设备）
      const allDevicesRes = await deviceApi.list({ size: 10000 })
      
      // 处理响应数据
      const gatewayProducts = Array.isArray(gatewayProductsRes.data) 
        ? gatewayProductsRes.data 
        : ((gatewayProductsRes.data as any)?.records || [])
      
      const childProducts = Array.isArray(childProductsRes.data)
        ? childProductsRes.data
        : ((childProductsRes.data as any)?.records || [])
      
      const allDevices = (allDevicesRes.data as any)?.records || []
      
      // 从所有设备中过滤出网关设备（deviceType 为 Gateway）
      const gatewayDevices = allDevices.filter((dev: any) => dev.deviceType === 'Gateway')
      
      // 只保留 DTU 类型的 Gateway 产品
      const dtuGatewayProducts = gatewayProducts.filter((p: any) => 
        p.protocolCode && p.protocolCode.includes('DTU')
      )
      
      // 获取 DTU Gateway 产品的 ID 列表
      const dtuGatewayProductIds = dtuGatewayProducts.map((p: any) => p.id)
      
      // 过滤出属于 DTU Gateway 产品的网关设备
      const dtuGatewayDevices = gatewayDevices.filter((gw: any) => 
        dtuGatewayProductIds.includes(gw.productId)
      )
      
      // 获取 DTU 网关设备的 ID 列表
      const dtuGatewayDeviceIds = dtuGatewayDevices.map((g: any) => g.id)
      
      // 过滤出子设备（deviceType 为 Child，且 pid 指向 DTU 网关设备）
      const childDevices = allDevices.filter((dev: any) => 
        dev.deviceType === 'Child' && dtuGatewayDeviceIds.includes(dev.pid)
      )
      
      // 构建三层结构：Child产品 -> 网关设备 -> 子设备
      const structuredData: Product[] = childProducts.map((childProduct: any) => {
        // 该 Child 产品下的所有子设备
        const productChildDevices = childDevices.filter((dev: any) => 
          dev.productId === childProduct.id
        )
        
        // 按网关设备分组这些子设备
        const gatewayDeviceMap = new Map<number, any>()
        
        productChildDevices.forEach((dev: any) => {
          if (!gatewayDeviceMap.has(dev.pid)) {
            // 查找对应的网关设备信息
            const gatewayDevice = dtuGatewayDevices.find((gw: any) => gw.id === dev.pid)
            
            if (gatewayDevice) {
              gatewayDeviceMap.set(dev.pid, {
                gatewayDevice,
                devices: []
              })
            }
          }
          
          const group = gatewayDeviceMap.get(dev.pid)
          if (group) {
            group.devices.push(dev)
          }
        })
        
        // 构建网关列表
        const gateways: Gateway[] = Array.from(gatewayDeviceMap.values()).map(({ gatewayDevice, devices }) => {
          
          return {
            id: gatewayDevice.id,
            name: gatewayDevice.name,
            status: gatewayDevice.status,
            deviceCount: devices.length,
            devices: devices.map((dev: any) => ({
              id: dev.id,
              uid: dev.uid || dev.id, // 设备唯一标识，优先使用 uid，fallback 到 id
              name: dev.name,
              deviceSn: dev.deviceSn,
              status: dev.status,
              signalStrength: dev.signalStrength || (80 + Math.floor(Math.random() * 21)), // 80-100
              userName: dev.userName,
              switchTime: dev.switchTime,
              address: dev.address,
              productName: childProduct.name, // 使用 Child 产品名
              gatewayName: gatewayDevice.name, // 网关设备名
              deviceGroupId: dev.deviceGroupId,
              deviceGroupName: dev.deviceGroupName,
              deviceTypeId: dev.deviceTypeId,
              deviceTypeName: dev.deviceTypeName,
              pname: gatewayDevice.name // 父设备名称（网关名称），用于详情页显示
            }))
          }
        })
        
        // 统计该 Child 产品下的总设备数和在线数
        const onlineCount = productChildDevices.filter((d: any) => d.status === 'online').length
        
        return {
          id: childProduct.id,
          name: childProduct.name,
          code: childProduct.code,
          totalDevices: productChildDevices.length,
          onlineDevices: onlineCount,
          gateways
        }
      })
      
      // 只保留有设备的 Child 产品
      const filteredData = structuredData.filter(p => p.totalDevices > 0)
      
      setProducts(filteredData)
      
      // 统计数据
      const totalDevices = childDevices.length
      const onlineDevices = childDevices.filter((d: any) => d.status === 'online').length
      
      setStatistics({
        totalDevices,
        onlineDevices,
        totalProducts: filteredData.length, // Child 产品数（只统计有设备的）
        totalGateways: dtuGatewayDevices.length // DTU 网关设备数
      })
      
      // 默认展开所有产品
      setExpandedProducts(filteredData.map(p => String(p.id)))
      
    } catch (error) {
      console.error('加载设备数据失败:', error)
      message.error('加载设备数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 监听滚动，控制回到顶部按钮显示
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  // 加载DTU网关选项
  useEffect(() => {
    const loadGateways = async () => {
      setGatewaysLoading(true)
      try {
        const res = await dtuApi.list({ size: 10000 })
        const gateways = (res.data as any)?.records || []
        setGatewayOptions(gateways.map((gw: any) => ({
          label: gw.name,
          value: gw.id
        })))
      } catch (error) {
        console.error('加载网关列表失败:', error)
      } finally {
        setGatewaysLoading(false)
      }
    }
    loadGateways()
  }, [])

  // 回到顶部
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // 收起所有产品
  const collapseAll = () => {
    setExpandedProducts([])
  }

  // 展开所有产品
  const expandAll = () => {
    setExpandedProducts(products.map(p => String(p.id)))
  }
  
  // 新增设备
  const handleAdd = () => {
    form.resetFields()
    setEditMode(false)
    setSelectedDevice(null)
    setModalVisible(true)
  }
  
  // 编辑设备
  const handleEdit = (device: Device) => {
    const deviceData = {
      id: device.id,
      name: device.name,
      deviceSn: device.deviceSn,
      productId: device.productName, // 需要从API获取productId
      deviceGroupId: device.deviceGroupId,
      pid: device.gatewayName, // 需要从API获取pid
      remark: ''
    }
    form.setFieldsValue(deviceData)
    setSelectedDevice(deviceData as any)
    setEditMode(true)
    setModalVisible(true)
  }
  
  // 查看详情
  const handleViewDetail = (device: Device) => {
    const detailDevice: BaseDevice = {
      id: device.id,
      name: device.name,
      deviceSn: device.deviceSn,
      status: device.status,
      productName: device.productName,
      deviceTypeId: device.deviceTypeId,
      deviceTypeName: device.deviceTypeName,
      deviceGroupName: device.deviceGroupName,
      pname: device.pname || device.gatewayName,
      userName: device.userName,
      switchTime: device.switchTime,
      address: device.address
    }
    setSelectedDevice(detailDevice)
    setDetailVisible(true)
  }
  
  // 删除设备
  const handleDelete = async (id: string | number) => {
    try {
      await deviceApi.delete(id)
      message.success('删除成功')
      loadData() // 重新加载数据
    } catch (error) {
      console.error('删除设备失败:', error)
      message.error('删除失败')
    }
  }
  
  // 保存设备（新增或编辑）
  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const data = {
        ...values,
        deviceType: 'Child' // DTU设备都是Child类型
      }
      
      if (editMode && selectedDevice) {
        await deviceApi.update({ ...data, id: selectedDevice.id })
        message.success('更新成功')
      } else {
        await deviceApi.create(data)
        message.success('创建成功')
      }
      
      setModalVisible(false)
      form.resetFields()
      loadData() // 重新加载数据
    } catch (error) {
      console.error('保存设备失败:', error)
      message.error('保存失败')
    }
  }
  
  // 分配用户
  const handleAssignUser = (device: Device) => {
    const detailDevice: BaseDevice = {
      id: device.id,
      name: device.name,
      deviceSn: device.deviceSn,
      status: device.status,
      productName: device.productName,
      deviceGroupName: device.deviceGroupName,
      pname: device.gatewayName,
      userName: device.userName,
      switchTime: device.switchTime,
      address: device.address
    }
    setSelectedDevice(detailDevice)
    setAssignUserVisible(true)
  }
  
  // 分配用户提交
  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    if (!selectedDevice) return
    
    try {
      await deviceApi.update({ 
        id: selectedDevice.id, 
        userId, 
        userAccount 
      })
      message.success('分配用户成功')
      setAssignUserVisible(false)
      loadData() // 重新加载数据
    } catch (error) {
      console.error('分配用户失败:', error)
      message.error('分配用户失败')
    }
  }
  
  // 打开历史记录
  const handleViewHistory = async (device: Device) => {
    try {
      // 使用 uid 而不是 id
      const deviceUid = device.uid || device.id
      
      // 先获取设备的 keyPoint（使用 uid）
      const res = await iotService.getModelKeyPoint(String(deviceUid))
      const keyPoint = res.data
      
      if (!keyPoint) {
        message.warning('该设备暂无数据采集配置')
        return
      }
      
      // 设置历史记录参数（使用 uid）
      setHistoryDeviceUid(String(deviceUid))
      setHistoryDeviceKeyPoint(keyPoint)
      setHistoryDeviceName(device.name)
      setShouldOpenHistory(true)
    } catch (error) {
      console.error('获取设备配置失败:', error)
      message.error('获取设备配置失败')
    }
  }

  // 过滤设备
  const filteredProducts = products.map(product => ({
    ...product,
    gateways: product.gateways.map(gateway => ({
      ...gateway,
      devices: gateway.devices.filter(device => {
        const matchSearch = searchText === '' || 
          device.name.includes(searchText) || 
          device.deviceSn.includes(searchText)
        const matchStatus = statusFilter === 'all' || device.status === statusFilter
        return matchSearch && matchStatus
      })
    })).filter(gateway => gateway.devices.length > 0)
  })).filter(product => product.gateways.length > 0)

  // 渲染设备卡片
  const renderDeviceCard = (device: Device) => {
    const signalColor = '#52c41a' // 统一使用绿色
    
    return (
      <Card 
        key={device.id}
        className={`device-card ${device.status}`}
        hoverable
        size="small"
        actions={[
          <Tooltip title="查看详情" key="detail">
            <EyeOutlined onClick={() => handleViewDetail(device)} />
          </Tooltip>,
          <Tooltip title="编辑" key="edit">
            <EditOutlined onClick={() => handleEdit(device)} />
          </Tooltip>,
          <Tooltip title="历史记录" key="history">
            <HistoryOutlined onClick={() => handleViewHistory(device)} />
          </Tooltip>,
          <Popconfirm
            key="delete"
            title="确定删除此设备吗？"
            onConfirm={() => handleDelete(device.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <DeleteOutlined />
            </Tooltip>
          </Popconfirm>
        ]}
      >
          <div className="device-header">
            <Space>
              <Avatar 
                size={40} 
                icon={<ApiOutlined />} 
                style={{ 
                  backgroundColor: device.status === 'online' ? '#52c41a' : '#d9d9d9' 
                }}
              />
              <div className="device-info">
                <div className="device-name">{device.name}</div>
                <div className="device-sn">设备编号: {device.deviceSn}</div>
              </div>
            </Space>
            <Badge 
              status={device.status === 'online' ? 'processing' : 'default'} 
              text={device.status === 'online' ? '在线' : '离线'}
            />
          </div>
          
          <div className="device-stats">
            <div className="stat-item">
              <span className="stat-label">
                <SignalFilled style={{ color: signalColor }} /> 信号强度
              </span>
              <Progress 
                percent={device.signalStrength} 
                size="small" 
                strokeColor={signalColor}
                showInfo={false}
              />
            </div>
            
            {device.deviceGroupName && (
              <div className="stat-item">
                <span className="stat-label">
                  <FolderOutlined /> 设备分组
                </span>
                <Tag color="cyan" className="stat-value">{device.deviceGroupName}</Tag>
              </div>
            )}
            
            {device.userName && (
              <div className="stat-item">
                <span className="stat-label">
                  <UserOutlined /> 所属用户
                </span>
                <Tag color="blue" className="stat-value">{device.userName}</Tag>
              </div>
            )}
            
            {device.switchTime && (
              <div className="stat-item">
                <span className="stat-label">
                  <ClockCircleOutlined /> 更新时间
                </span>
                <span className="stat-value">{device.switchTime}</span>
              </div>
            )}
          </div>
        </Card>
    )
  }

  // 渲染网关卡片
  const renderGatewayCard = (gateway: Gateway, productId: string | number) => {
    if (gateway.devices.length === 0) return null
    
    return (
      <Card 
        key={gateway.id}
        className="gateway-card"
        title={
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Space>
              <ClusterOutlined style={{ fontSize: 18, color: '#52c41a' }} />
              <span className="gateway-name">{gateway.name}</span>
              <Badge 
                status={gateway.status === 'online' ? 'processing' : 'default'} 
                text={gateway.status === 'online' ? '在线' : '离线'}
              />
              <Tag color="cyan">{gateway.devices.length} 台设备</Tag>
            </Space>
            <Tag color="green" style={{ fontSize: 11, padding: '0 6px' }}>网关</Tag>
          </Space>
        }
        size="small"
        style={{ marginBottom: 16 }}
      >
        <div className="devices-grid">
          {gateway.devices.map(device => renderDeviceCard(device))}
        </div>
      </Card>
    )
  }

  // 渲染产品卡片
  const renderProductCard = (product: Product) => {
    if (product.gateways.length === 0) return null
    
    const onlineRate = product.totalDevices > 0 
      ? Math.round((product.onlineDevices / product.totalDevices) * 100) 
      : 0
    
    return (
      <Collapse 
        activeKey={expandedProducts}
        onChange={(keys) => setExpandedProducts(keys as string[])}
        key={product.id}
        className="product-collapse"
        style={{ marginBottom: 24 }}
        items={[
          {
            key: String(product.id),
            label: (
              <div className="product-header">
                <Space size="large" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space size="large">
                    <Space size="small">
                      <Avatar 
                        size={36} 
                        icon={<AppstoreOutlined />} 
                        style={{ backgroundColor: '#1890ff' }}
                      />
                      <div style={{ paddingBottom: '4px' }}>
                        <div className="product-name" style={{ fontWeight: 500, marginBottom: 2, transform: 'translateY(-5px)' }}>{product.name}</div>
                        <Tag color="blue" style={{ fontSize: 12 }}>{product.code}</Tag>
                      </div>
                    </Space>
                    
                    <Statistic 
                      title="设备总数" 
                      value={product.totalDevices} 
                      prefix={<ApiOutlined style={{ fontSize: 14 }} />}
                      valueStyle={{ fontSize: 18, color: '#1890ff' }}
                    />
                    
                    <Statistic 
                      title="在线设备" 
                      value={product.onlineDevices} 
                      prefix={<SignalFilled style={{ fontSize: 14 }} />}
                      valueStyle={{ fontSize: 18, color: '#52c41a' }}
                      suffix={<span style={{ fontSize: 12 }}>/ {product.totalDevices}</span>}
                    />
                    
                    <div style={{ width: 160 }}>
                      <div style={{ marginBottom: 2, color: '#666', fontSize: 12 }}>在线率</div>
                      <Progress 
                        percent={onlineRate} 
                        size="small"
                        strokeColor={{
                          '0%': '#108ee9',
                          '100%': '#52c41a',
                        }}
                      />
                    </div>
                    
                    <Tag color="purple" style={{ fontSize: 12 }}>{product.gateways.length} 个网关</Tag>
                  </Space>
                  
                  <Tag color="purple" style={{ fontSize: 11, padding: '0 6px' }}>产品</Tag>
                </Space>
              </div>
            ),
            children: (
              <div className="product-content">
                {product.gateways.map(gateway => renderGatewayCard(gateway, product.id))}
              </div>
            ),
            className: "product-panel"
          }
        ]}
      />
    )
  }

  const headerActions = (
    <Space>
      <Button 
        type="primary" 
        icon={<PlusOutlined />} 
        onClick={handleAdd}
      >
        新增设备
      </Button>
      <Input
        placeholder="搜索设备名称或编号"
        prefix={<SearchOutlined />}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        style={{ width: 250 }}
        allowClear
      />
      <Select
        value={statusFilter}
        onChange={setStatusFilter}
        style={{ width: 120 }}
        options={[
          { label: '全部状态', value: 'all' },
          { label: '在线', value: 'online' },
          { label: '离线', value: 'offline' }
        ]}
      />
      <Button 
        icon={<ShrinkOutlined />} 
        onClick={collapseAll}
        title="收起全部产品"
      >
        收起全部
      </Button>
      <Button 
        icon={<ArrowsAltOutlined />} 
        onClick={expandAll}
        title="展开全部产品"
      >
        展开全部
      </Button>
      <Button 
        icon={<ReloadOutlined />} 
        onClick={loadData}
        title="刷新数据"
      >
        刷新
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper
      title="DTU网关设备"
      description="以产品、网关、设备的层级卡片展示，直观呈现设备分组与状态"
      headerActions={headerActions}
    >
      {/* 顶部统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic 
              title="设备总数" 
              value={statistics.totalDevices} 
              prefix={<ApiOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic 
              title="在线设备" 
              value={statistics.onlineDevices} 
              prefix={<SignalFilled style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
              suffix={
                <span style={{ fontSize: 14, color: '#999' }}>
                  / {statistics.totalDevices}
                </span>
              }
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic 
              title="产品数量" 
              value={statistics.totalProducts} 
              prefix={<AppstoreOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic 
              title="网关数量" 
              value={statistics.totalGateways} 
              prefix={<ClusterOutlined style={{ color: '#13c2c2' }} />}
              valueStyle={{ color: '#13c2c2' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 设备卡片区域 */}
      <Spin spinning={loading}>
        {filteredProducts.length > 0 ? (
          filteredProducts.map(product => renderProductCard(product))
        ) : (
          <Empty description="暂无设备数据" />
        )}
      </Spin>

      {/* 回到顶部按钮 */}
      {showBackToTop && (
        <button
          className="back-to-top"
          onClick={scrollToTop}
          aria-label="回到顶部"
        >
          <UpOutlined />
        </button>
      )}
      
      {/* 新增/编辑设备Modal */}
      <Modal
        title={editMode ? '编辑设备' : '新增设备'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        width={600}
        okText="保存"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
          autoComplete="off"
        >
          <Form.Item
            label="设备名称"
            name="name"
            rules={[{ required: true, message: '请输入设备名称' }]}
          >
            <Input placeholder="请输入设备名称" />
          </Form.Item>

          <Form.Item
            label="设备编号"
            name="deviceSn"
            rules={[{ required: true, message: '请输入设备编号' }]}
          >
            <Input placeholder="请输入设备编号" />
          </Form.Item>

          <Form.Item
            label="所属产品"
            name="productId"
            rules={[{ required: true, message: '请选择所属产品' }]}
          >
            <Select
              placeholder="请选择产品"
              options={productOptions}
              loading={productsLoading}
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            label="所属分组"
            name="deviceGroupId"
          >
            <TreeSelect
              placeholder="请选择分组（选填）"
              treeData={groupOptions}
              loading={groupsLoading}
              showSearch
              allowClear
              treeDefaultExpandAll
            />
          </Form.Item>

          <Form.Item
            label="所属网关"
            name="pid"
          >
            <Select
              placeholder="请选择网关（选填）"
              options={gatewayOptions}
              loading={gatewaysLoading}
              showSearch
              allowClear
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            label="备注"
            name="remark"
          >
            <Input.TextArea 
              placeholder="请输入备注信息" 
              rows={4}
            />
          </Form.Item>
        </Form>
      </Modal>
      
      {/* 设备详情抽屉 */}
      <DeviceDetailDrawer
        visible={detailVisible}
        onClose={() => {
          setDetailVisible(false)
          setSelectedDevice(null)
        }}
        device={selectedDevice}
        title="DTU设备详情"
        deviceType="DTU"
        onEdit={(device) => {
          setDetailVisible(false)
          handleEdit(device as Device)
        }}
        onAssignUser={(device) => {
          setDetailVisible(false)
          handleAssignUser(device as Device)
        }}
        onDelete={(id) => {
          setDetailVisible(false)
          handleDelete(id)
        }}
      />
      
      {/* 分配用户Modal */}
      <AssignUserModal
        visible={assignUserVisible}
        entity={selectedDevice}
        entityType="设备"
        entityFields={[
          { label: '设备编号', value: selectedDevice?.deviceSn }
        ]}
        currentUser={selectedDevice?.userName}
        onOk={handleAssignUserSubmit}
        onCancel={() => setAssignUserVisible(false)}
      />
      
      {/* 历史记录Modal */}
      <HistoryRecordsModal
        controller={historyController}
        deviceName={historyDeviceName}
      />
    </AdminPageWrapper>
  )
}

export default DtuDeviceCardPage

