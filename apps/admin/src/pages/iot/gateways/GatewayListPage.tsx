/**
 * 网关管理页面
 * 管理IoT网关设备及其子设备关联
 */

import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper, gatewayApi } from '@shared'
import { showErrorMessage } from '@/shared'
import { Button, Space, Tag, Badge, Modal, message, Tooltip } from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined, 
  PoweroffOutlined,
  ClusterOutlined,
  ApiOutlined,
  SyncOutlined 
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface Gateway extends BaseEntity {
  name: string
  gatewayId: string
  protocol: string
  deviceCount: number
  status: 'online' | 'offline' | 'error'
  ip?: string
  port?: number
  description?: string
}

// 状态配置
const statusConfig = {
  online: { color: 'success', text: '在线', badgeStatus: 'success' as const },
  offline: { color: 'default', text: '离线', badgeStatus: 'default' as const },
  error: { color: 'error', text: '异常', badgeStatus: 'error' as const }
}

const columns: TableColumn<Gateway>[] = [
  {
    key: 'name',
    title: '网关名称',
    dataIndex: 'name',
    width: 180,
    render: (text: string, record: Gateway) => (
      <Space>
        <ClusterOutlined style={{ color: '#1890ff' }} />
        <span style={{ fontWeight: 500 }}>{text}</span>
      </Space>
    )
  },
  {
    key: 'gatewayId',
    title: '网关标识',
    dataIndex: 'gatewayId',
    width: 150,
    render: (text: string) => (
      <Tag color="blue">{text}</Tag>
    )
  },
  {
    key: 'protocol',
    title: '通信协议',
    dataIndex: 'protocol',
    width: 120,
    render: (text: string) => (
      <Tag icon={<ApiOutlined />} color="purple">{text}</Tag>
    )
  },
  {
    key: 'ip',
    title: 'IP地址',
    dataIndex: 'ip',
    width: 150,
    render: (text: string, record: Gateway) => (
      <span style={{ fontFamily: 'monospace' }}>
        {text}:{record.port || 'N/A'}
      </span>
    )
  },
  {
    key: 'deviceCount',
    title: '子设备数',
    dataIndex: 'deviceCount',
    width: 100,
    align: 'center',
    render: (count: number) => (
      <Badge count={count} showZero style={{ backgroundColor: '#52c41a' }} />
    )
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 100,
    render: (status: keyof typeof statusConfig) => {
      const config = statusConfig[status] || statusConfig['offline']
      return (
        <Badge status={config.badgeStatus} text={config.text} />
      )
    }
  },
  {
    key: 'description',
    title: '描述',
    dataIndex: 'description',
    ellipsis: true,
    render: (text: string) => (
      <Tooltip title={text}>
        <span>{text || '-'}</span>
      </Tooltip>
    )
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '网关名称',
    type: 'input',
    placeholder: '请输入网关名称'
  },
  {
    name: 'gatewayId',
    label: '网关标识',
    type: 'input',
    placeholder: '请输入网关标识'
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '在线', value: 'online' },
      { label: '离线', value: 'offline' },
      { label: '异常', value: 'error' }
    ]
  },
  {
    name: 'protocol',
    label: '通信协议',
    type: 'select',
    options: [
      { label: 'MQTT', value: 'mqtt' },
      { label: 'TCP', value: 'tcp' },
      { label: 'HTTP', value: 'http' },
      { label: 'Modbus', value: 'modbus' }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '网关名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入网关名称' }]
  },
  {
    name: 'gatewayId',
    label: '网关标识',
    type: 'input',
    required: true,
    rules: [
      { required: true, message: '请输入网关标识' },
      { pattern: /^[A-Za-z0-9_-]+$/, message: '只能包含字母、数字、下划线和连字符' }
    ],
    tooltip: '网关的唯一标识，用于设备连接'
  },
  {
    name: 'protocol',
    label: '通信协议',
    type: 'select',
    required: true,
    options: [
      { label: 'MQTT', value: 'mqtt' },
      { label: 'TCP', value: 'tcp' },
      { label: 'HTTP', value: 'http' },
      { label: 'Modbus', value: 'modbus' }
    ]
  },
  {
    name: 'ip',
    label: 'IP地址',
    type: 'input',
    required: true,
    rules: [
      { required: true, message: '请输入IP地址' },
      { 
        pattern: /^(\d{1,3}\.){3}\d{1,3}$/, 
        message: '请输入正确的IP地址格式' 
      }
    ]
  },
  {
    name: 'port',
    label: '端口号',
    type: 'input',
    required: true,
    rules: [
      { required: true, message: '请输入端口号' },
      { 
        pattern: /^[0-9]+$/, 
        message: '端口号必须为数字' 
      }
    ]
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    required: true,
    options: [
      { label: '在线', value: 'online' },
      { label: '离线', value: 'offline' },
      { label: '异常', value: 'error' }
    ]
  },
  {
    name: 'description',
    label: '描述',
    type: 'textarea',
    rows: 3
  }
]

const GatewayListPage: React.FC = () => {
  const [selectedGateway, setSelectedGateway] = useState<Gateway | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [triggerCreate, setTriggerCreate] = useState(0)

  // 重启网关
  const handleRestart = (record: Gateway) => {
    Modal.confirm({
      title: '确认重启',
      content: `确定要重启网关 "${record.name}" 吗？`,
      icon: <SyncOutlined />,
      okText: '确认重启',
      cancelText: '取消',
      onOk: async () => {
        try {
          await gatewayApi.restart(record.id)
          message.success('网关重启指令已发送')
        } catch (error) {
          showErrorMessage(message, error, '重启失败')
        }
      }
    })
  }

  // 刷新列表
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
    message.success('刷新成功')
  }

  // 打开新增弹窗
  const handleCreate = () => {
    setTriggerCreate(prev => prev + 1)
  }

  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={handleCreate}
      >
        新增网关
      </Button>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
      >
        刷新
      </Button>
    </Space>
  )

  // 查看子设备
  const handleViewDevices = async (record: Gateway) => {
    setSelectedGateway(record)
    try {
      const response = await gatewayApi.getChildDevices(record.id)
      const devices = Array.isArray(response) ? response : []
      Modal.info({
        title: `网关 "${record.name}" 的子设备列表`,
        width: 600,
        content: (
          <div style={{ maxHeight: 400, overflow: 'auto' }}>
            {devices && devices.length > 0 ? (
              <Space direction="vertical" style={{ width: '100%' }}>
                {devices.map((device: any, index: number) => (
                  <div key={index} style={{ 
                    padding: '8px 12px', 
                    background: '#f5f5f5', 
                    borderRadius: 4 
                  }}>
                    <Space>
                      <span>{device.name}</span>
                      <Tag color={device.status === 'online' ? 'green' : 'default'}>
                        {device.status}
                      </Tag>
                    </Space>
                  </div>
                ))}
              </Space>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                暂无子设备
              </div>
            )}
          </div>
        )
      })
    } catch (error) {
      showErrorMessage(message, error, '获取子设备列表失败')
    }
  }

  // 自定义操作列
  const customActionRender = (record: Gateway) => (
    <Space size="small">
      <Tooltip title="重启网关">
        <Button
          type="link"
          size="small"
          icon={<PoweroffOutlined />}
          onClick={() => handleRestart(record)}
        />
      </Tooltip>
      <Tooltip title="查看子设备">
        <Button
          type="link"
          size="small"
          onClick={() => handleViewDevices(record)}
        >
          子设备({record.deviceCount})
        </Button>
      </Tooltip>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="网关管理" 
      description="管理IoT网关设备、监控状态与子设备关联"
      headerActions={headerActions}
    >
      <SmartCrudPage<Gateway>
        key={refreshKey}
        title=""
        endpoint="/iot/gateway"
        columns={columns}
        toolbar={false}
        searchFields={searchFields}
        formFields={formFields}
        customActionRender={customActionRender}
        triggerCreate={triggerCreate}
        api={{
          list: '/iot/gateway/view',
          create: '/iot/gateway/add',
          update: '/iot/gateway/edit',
          delete: '/iot/gateway/del'
        }}
      />
    </AdminPageWrapper>
  )
}

export default GatewayListPage
