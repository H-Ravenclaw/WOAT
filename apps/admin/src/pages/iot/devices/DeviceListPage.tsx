/**
 * 设备管理页面 - 卡片式布局
 * 对应demo项目的 iot/device 功能
 */

import React, { useState, useMemo } from 'react'
import { AdminPageWrapper, useSmartCrud, deviceApi } from '@shared'
import { Button, Space, Card, Row, Col, Badge, Tag, Input, Select, Modal, Form, message, Spin, Empty } from 'antd'
import { PlusOutlined, ReloadOutlined, EditOutlined, DeleteOutlined, ApiOutlined, EnvironmentOutlined, ClockCircleOutlined } from '@ant-design/icons'
import type { BaseEntity } from '@shared'
import './styles.scss'

interface Device extends BaseEntity {
  name: string
  deviceKey: string
  productName: string
  gatewayName?: string
  status: 'online' | 'offline' | 'alarm'
  location?: string
  lastOnlineTime?: string
}

interface SearchParams {
  name?: string
  deviceKey?: string
  status?: string
}

// 状态配置
const statusConfig = {
  online: { color: 'success', text: '在线', badgeStatus: 'success' as const },
  offline: { color: 'default', text: '离线', badgeStatus: 'default' as const },
  alarm: { color: 'warning', text: '告警', badgeStatus: 'warning' as const }
}

// 设备卡片组件
const DeviceCard: React.FC<{
  device: Device
  onEdit: (device: Device) => void
  onDelete: (id: string | number) => void
}> = ({ device, onEdit, onDelete }) => {
  const statusInfo = statusConfig[device.status]
  
  return (
    <Card
      className="device-card"
      hoverable
      actions={[
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => onEdit(device)}
        >
          编辑
        </Button>,
        <Button
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => onDelete(device.id)}
        >
          删除
        </Button>
      ]}
    >
      <div className="device-card-header">
        <Badge status={statusInfo.badgeStatus} />
        <span className="device-name">{device.name}</span>
      </div>
      
      <div className="device-card-content">
        <div className="device-info-item">
          <ApiOutlined className="device-icon" />
          <span className="device-label">设备标识:</span>
          <span className="device-value">{device.deviceKey}</span>
        </div>
        
        <div className="device-info-item">
          <span className="device-label">所属网关:</span>
          <Tag color="green">{device.gatewayName || '未分配网关'}</Tag>
        </div>
        
        {device.location && (
          <div className="device-info-item">
            <EnvironmentOutlined className="device-icon" />
            <span className="device-value">{device.location}</span>
          </div>
        )}
        
        {device.lastOnlineTime && (
          <div className="device-info-item">
            <ClockCircleOutlined className="device-icon" />
            <span className="device-label">最后上线:</span>
            <span className="device-value">{device.lastOnlineTime}</span>
          </div>
        )}
      </div>
      
      <div className="device-card-footer">
        <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
      </div>
    </Card>
  )
}

const DeviceListPage: React.FC = () => {
  // 使用 useSmartCrud hook 管理 CRUD 操作
  const {
    data: devices,
    total,
    loading,
    current,
    size,
    refresh,
    search,
    create,
    update,
    remove,
    changePage
  } = useSmartCrud<Device>({
    endpoint: '/iot/device',
    autoLoad: true,
    initialPageSize: 12,
    api: {
      list: '/iot/device/view',
      create: '/iot/device/add',
      update: '/iot/device/edit',
      delete: '/iot/device/del'
    }
  })

  const [modalVisible, setModalVisible] = useState(false)
  const [editingDevice, setEditingDevice] = useState<Device | null>(null)
  const [form] = Form.useForm()

  // 按产品类型分组设备
  const devicesByProduct = useMemo(() => {
    const groups: Record<string, Device[]> = {}
    
    devices.forEach(device => {
      const productName = device.productName || '未分配产品'
      if (!groups[productName]) {
        groups[productName] = []
      }
      groups[productName].push(device)
    })
    
    return groups
  }, [devices])

  // 搜索处理
  const handleSearch = (values: Partial<SearchParams>) => {
    search(values)
  }

  // 重置搜索
  const handleReset = () => {
    search({})
  }

  // 打开新增/编辑弹窗
  const handleOpenModal = (device?: Device) => {
    setEditingDevice(device || null)
    if (device) {
      form.setFieldsValue(device)
    } else {
      form.resetFields()
    }
    setModalVisible(true)
  }

  // 保存设备
  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      
      if (editingDevice) {
        await update(editingDevice.id, values)
      } else {
        await create(values)
      }
      
      // 操作成功，关闭弹窗并重置表单
      setModalVisible(false)
      form.resetFields()
    } catch (error) {
      // 表单验证失败或 API 错误，useSmartCrud 已处理错误提示
    }
  }

  // 删除设备
  const handleDelete = async (id: string | number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个设备吗？',
      onOk: async () => {
        try {
          await remove(id)
          // 删除成功，useSmartCrud 已自动刷新列表和显示成功提示
        } catch (error) {
          // 错误已由 useSmartCrud 处理
        }
      }
    })
  }

  // 页面头部操作按钮
  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => handleOpenModal()}
      >
        新增设备
      </Button>
      <Button
        icon={<ReloadOutlined />}
        onClick={refresh}
      >
        刷新
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="设备管理" 
      description="管理IoT设备信息、状态监控与配置"
      headerActions={headerActions}
    >
      {/* 搜索栏 */}
      <Card className="device-search-card" style={{ marginBottom: 16 }}>
        <Space size="middle" wrap>
          <Input.Search
            placeholder="搜索设备名称"
            allowClear
            style={{ width: 200 }}
            onSearch={(value) => handleSearch({ name: value })}
          />
          <Input.Search
            placeholder="搜索设备标识"
            allowClear
            style={{ width: 200 }}
            onSearch={(value) => handleSearch({ deviceKey: value })}
          />
          <Select
            placeholder="选择状态"
            allowClear
            style={{ width: 120 }}
            onChange={(value) => handleSearch({ status: value })}
            options={[
              { label: '在线', value: 'online' },
              { label: '离线', value: 'offline' },
              { label: '告警', value: 'alarm' }
            ]}
          />
          <Button onClick={handleReset}>重置</Button>
        </Space>
      </Card>

      {/* 设备卡片列表 - 按产品分组 */}
      <Spin spinning={loading}>
        {devices.length === 0 ? (
          <Empty description="暂无设备数据" style={{ padding: '60px 0' }} />
        ) : (
          <>
            {Object.entries(devicesByProduct).map(([productName, productDevices]) => (
              <div key={productName} className="product-group">
                {/* 产品分组标题 */}
                <div className="product-group-header">
                  <div className="product-group-title">
                    <Tag color="blue" style={{ fontSize: '14px', padding: '4px 12px' }}>
                      {productName}
                    </Tag>
                    <span className="product-device-count">
                      {productDevices.length} 个设备
                    </span>
                  </div>
                </div>
                
                {/* 该产品下的设备卡片 */}
                <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                  {productDevices.map(device => (
                    <Col key={device.id} xs={24} sm={12} md={8} lg={6} xl={6}>
                      <DeviceCard
                        device={device}
                        onEdit={handleOpenModal}
                        onDelete={handleDelete}
                      />
                    </Col>
                  ))}
                </Row>
              </div>
            ))}
            
            {/* 分页控制 */}
            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#8c8c8c' }}>共 {total} 个设备</span>
              <Space>
                <Button
                  disabled={current === 1}
                  onClick={() => changePage(current - 1, size)}
                >
                  上一页
                </Button>
                <span>第 {current} 页</span>
                <Button
                  disabled={current * size >= total}
                  onClick={() => changePage(current + 1, size)}
                >
                  下一页
                </Button>
                <Select
                  value={size}
                  onChange={(value) => changePage(1, value)}
                  options={[
                    { label: '12 条/页', value: 12 },
                    { label: '24 条/页', value: 24 },
                    { label: '48 条/页', value: 48 }
                  ]}
                  style={{ width: 110 }}
                />
              </Space>
            </div>
          </>
        )}
      </Spin>

      {/* 新增/编辑弹窗 */}
      <Modal
        title={editingDevice ? '编辑设备' : '新增设备'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="设备名称"
            rules={[{ required: true, message: '请输入设备名称' }]}
          >
            <Input placeholder="请输入设备名称" />
          </Form.Item>
          
          <Form.Item
            name="deviceKey"
            label="设备标识"
            rules={[{ required: true, message: '请输入设备标识' }]}
          >
            <Input placeholder="请输入设备标识" />
          </Form.Item>
          
          <Form.Item
            name="productName"
            label="所属产品"
            rules={[{ required: true, message: '请选择所属产品' }]}
          >
            <Input placeholder="请输入产品名称" />
          </Form.Item>
          
          <Form.Item
            name="location"
            label="设备位置"
          >
            <Input placeholder="请输入设备安装位置" />
          </Form.Item>
          
          <Form.Item
            name="status"
            label="设备状态"
            rules={[{ required: true, message: '请选择设备状态' }]}
          >
            <Select
              options={[
                { label: '在线', value: 'online' },
                { label: '离线', value: 'offline' },
                { label: '告警', value: 'alarm' }
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageWrapper>
  )
}

export default DeviceListPage
