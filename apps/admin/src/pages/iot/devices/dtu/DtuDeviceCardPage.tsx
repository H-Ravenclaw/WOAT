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
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import { useAuthStore } from '@/services/store/authStore'
import { hasActionPermission } from '@/components/layouts/menuMapping'
import { showErrorMessage } from '@/shared'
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
  InputNumber,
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
  productId?: string | number  // 产品ID
  productName?: string
  pid?: string | number  // 网关ID
  gatewayName?: string
  deviceGroupId?: string | number
  deviceGroupName?: string
  deviceTypeId?: string | number
  deviceTypeName?: string
  pname?: string  // 父设备名称（网关名称）
  remark?: string  // 备注
  config?: any  // 配置信息
  ctrlMode?: string  // 控制模式
  gatewayId?: string | number  // 网关ID（备用）
  lat?: number | null  // 纬度
  lon?: number | null  // 经度
}

const DtuDeviceCardPage: React.FC = () => {
  const { message } = App.useApp()
  const { authMap } = useAuthStore()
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
      showErrorMessage(message, e, '历史记录加载失败')
    }
  })
  
  // 监听历史记录参数变化，自动打开 Modal
  useEffect(() => {
    if (shouldOpenHistory && historyDeviceUid && historyDeviceKeyPoint) {
      historyController.actions.open()
      setShouldOpenHistory(false)
    }
  }, [shouldOpenHistory, historyDeviceUid, historyDeviceKeyPoint, historyDeviceName, historyController.actions])

  const loadData = async () => {
    setLoading(true)
    try {
      const childProductsRes = await productApi.listByType('Child')
      const allDevicesRes = await deviceApi.list({ size: 10000 })
      
      const childProducts = Array.isArray(childProductsRes.data)
        ? childProductsRes.data
        : ((childProductsRes.data as any)?.records || [])
      
      const allDevices = (allDevicesRes.data as any)?.records || []
      
      const gatewayDevices = allDevices.filter((dev: any) => dev.deviceType === 'Gateway')
      const gatewayDeviceIds = gatewayDevices.map((g: any) => g.id)
      
      const childDevices = allDevices.filter((dev: any) => 
        dev.deviceType === 'Child' && gatewayDeviceIds.includes(dev.pid)
      )
      
      const structuredData: Product[] = childProducts.map((childProduct: any) => {
        const productChildDevices = childDevices.filter((dev: any) => dev.productId === childProduct.id)
        const gatewayDeviceMap = new Map<number, any>()
        
        productChildDevices.forEach((dev: any) => {
          if (!gatewayDeviceMap.has(dev.pid)) {
            const gatewayDevice = gatewayDevices.find((gw: any) => gw.id === dev.pid)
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
        
        const gateways: Gateway[] = Array.from(gatewayDeviceMap.values()).map(({ gatewayDevice, devices }) => ({
          id: gatewayDevice.id,
          name: gatewayDevice.name,
          status: gatewayDevice.status,
          deviceCount: devices.length,
          devices: devices.map((dev: any) => ({
            id: dev.id,
            uid: dev.uid || dev.id,
            name: dev.name,
            deviceSn: dev.deviceSn,
            status: dev.status,
            signalStrength: dev.signalStrength || (80 + Math.floor(Math.random() * 21)),
            userName: dev.userName,
            switchTime: dev.switchTime,
            address: dev.address,
            productId: dev.productId,
            productName: childProduct.name,
            pid: dev.pid,
            gatewayName: gatewayDevice.name,
            deviceGroupId: dev.deviceGroupId,
            deviceGroupName: dev.deviceGroupName,
            deviceTypeId: dev.deviceTypeId,
            deviceTypeName: dev.deviceTypeName,
            pname: gatewayDevice.name,
            remark: dev.remark,
            config: dev.config,
            ctrlMode: dev.ctrlMode,
            gatewayId: dev.gatewayId,
            lat: dev.lat,
            lon: dev.lon
          }))
        }))
        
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
      
      const filteredData = structuredData.filter(p => p.totalDevices > 0)
      setProducts(filteredData)
      
      const totalDevices = childDevices.length
      const onlineDevices = childDevices.filter((d: any) => d.status === 'online').length
      
      setStatistics({
        totalDevices,
        onlineDevices,
        totalProducts: filteredData.length,
        totalGateways: gatewayDevices.length
      })
      
      setExpandedProducts(filteredData.map(p => String(p.id)))
      
    } catch (error) {
      console.error('加载设备数据失败:', error)
      showErrorMessage(message, error, '加载设备数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  useEffect(() => {
    const loadGateways = async () => {
      setGatewaysLoading(true)
      try {
        const res = await deviceApi.list({ size: 10000 })
        const allDevices = (res.data as any)?.records || []
        const gateways = allDevices.filter((dev: any) => dev.deviceType === 'Gateway')
        
        setGatewayOptions(gateways.map((gw: any) => ({
          label: `${gw.name} (${gw.gatewayName || gw.productName || '网关'})`,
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
      productId: device.productId,
      deviceGroupId: device.deviceGroupId,
      pid: device.pid,
      remark: device.remark || ''
    }
    form.setFieldsValue(deviceData)
    // 保存完整的设备信息，用于保存时传入其他字段
    setSelectedDevice({
      ...device,
      ...deviceData
    } as any)
    setEditMode(true)
    setModalVisible(true)
  }
  
  // 查看详情
  const handleViewDetail = (device: Device) => {
    // 保存完整的设备信息，以便在详情抽屉中进行编辑、分配用户等操作时使用
    setSelectedDevice(device as any)
    setDetailVisible(true)
  }
  
  // 删除设备（后端要求数组形式，无 key）
  const handleDelete = async (id: string | number) => {
    try {
      await dtuApi.delete([id])
      message.success('删除成功')
      loadData() // 重新加载数据
    } catch (error) {
      console.error('删除设备失败:', error)
      showErrorMessage(message, error, '删除失败')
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
        // 编辑时也使用 DTU 保存接口，携带 id 和其他字段信息
        const payload = {
          id: selectedDevice.id,
          // 来自用户输入
          name: values.name,
          deviceSn: values.deviceSn,
          productId: values.productId,
          deviceGroupId: values.deviceGroupId,
          pid: values.pid,
          // 保留设备原有的其他字段信息
          address: selectedDevice.address || null,
          config: selectedDevice.config || { dataFormat: 'ABCD' },
          ctrlMode: selectedDevice.ctrlMode || 'ON',
          gatewayId: selectedDevice.gatewayId || selectedDevice.pid || null,
          lat: selectedDevice.lat || null,
          lon: selectedDevice.lon || null,
          uid: selectedDevice.uid || null,
          deviceTypeId: selectedDevice.deviceTypeId || null,
          remark: values.remark || selectedDevice.remark || null
        }
        await dtuApi.saveOrUpdate(payload)
        message.success('更新成功')
      } else {
        // 使用 DTU 保存接口，并按示例构造请求体
        const payload = {
          // 来自用户输入
          name: values.name,
          deviceSn: values.deviceSn,
          productId: values.productId,
          deviceGroupId: values.deviceGroupId,
          pid: values.pid,
          // 其余按要求写死
          address: null,
          config: { dataFormat: 'ABCD' },
          ctrlMode: 'ON',
          gatewayId: 11,
          lat: null,
          lon: null,
          uid: null
        }
        await dtuApi.saveOrUpdate(payload)
        message.success('创建成功')
      }
      
      setModalVisible(false)
      form.resetFields()
      loadData() // 重新加载数据
    } catch (error) {
      console.error('保存设备失败:', error)
      showErrorMessage(message, error, '保存失败')
    }
  }
  
  // 分配用户
  const handleAssignUser = (device: Device) => {
    // 保存完整的设备信息，用于分配用户时传入所有字段
    setSelectedDevice(device as any)
    setAssignUserVisible(true)
  }
  
  // 分配用户提交
  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    if (!selectedDevice) return
    
    try {
      // 使用 dtuApi.saveOrUpdate 接口，传入设备的完整信息，只更新 createBy 字段
      const payload = {
        id: selectedDevice.id,
        // 保留设备的所有原有字段信息
        name: selectedDevice.name,
        deviceSn: selectedDevice.deviceSn,
        productId: selectedDevice.productId,
        deviceGroupId: selectedDevice.deviceGroupId,
        pid: selectedDevice.pid,
        address: selectedDevice.address || null,
        config: selectedDevice.config || { dataFormat: 'ABCD' },
        ctrlMode: selectedDevice.ctrlMode || 'ON',
        gatewayId: selectedDevice.gatewayId || selectedDevice.pid || null,
        lat: selectedDevice.lat || null,
        lon: selectedDevice.lon || null,
        uid: selectedDevice.uid || null,
        deviceTypeId: selectedDevice.deviceTypeId || null,
        remark: selectedDevice.remark || null,
        // 更新 createBy 字段（分配用户）
        createBy: userId
      }
      await dtuApi.saveOrUpdate(payload)
      message.success('分配用户成功')
      setAssignUserVisible(false)
      loadData() // 重新加载数据
    } catch (error) {
      console.error('分配用户失败:', error)
      showErrorMessage(message, error, '分配用户失败')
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
      showErrorMessage(message, error, '获取设备配置失败')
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
          hasActionPermission('devices-dtu:edit', authMap) ? (
            <Tooltip title="编辑" key="edit">
              <EditOutlined onClick={() => handleEdit(device)} />
            </Tooltip>
          ) : null,
          <Tooltip title="历史记录" key="history">
            <HistoryOutlined onClick={() => handleViewHistory(device)} />
          </Tooltip>,
          hasActionPermission('devices-dtu:delete', authMap) ? (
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
          ) : null
        ].filter(Boolean)}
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
                <div className="device-sn">从站地址: {device.deviceSn}</div>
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
            
            <div className="stat-item">
              <span className="stat-label">
                <FolderOutlined /> 设备分组
              </span>
              {device.deviceGroupName ? (
                <Tag color="cyan" className="stat-value">{device.deviceGroupName}</Tag>
              ) : (
                <span className="stat-value">-</span>
              )}
            </div>
            
            <div className="stat-item">
              <span className="stat-label">
                <UserOutlined /> 所属用户
              </span>
              {device.userName ? (
                <Tag color="blue" className="stat-value">{device.userName}</Tag>
              ) : (
                <span className="stat-value">-</span>
              )}
            </div>
            
            <div className="stat-item">
              <span className="stat-label">
                <ClockCircleOutlined /> 更新时间
              </span>
              <span className="stat-value">{device.switchTime || '-'}</span>
            </div>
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
      <PermissionButton
        permission="devices-dtu:add"
        type="primary" 
        icon={<PlusOutlined />} 
        onClick={handleAdd}
      >
        新增设备
      </PermissionButton>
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
            label="从站地址"
            name="deviceSn"
            rules={[{ required: true, message: '请输入从站地址' }]}
          >
            <InputNumber 
              placeholder="请输入从站地址" 
              style={{ width: '100%' }}
              min={0}
              precision={0}
            />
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
            rules={[{ required: true, message: '请选择所属网关' }]}
          >
            <Select
              placeholder="请选择网关"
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
          { label: '从站地址', value: selectedDevice?.deviceSn }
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

