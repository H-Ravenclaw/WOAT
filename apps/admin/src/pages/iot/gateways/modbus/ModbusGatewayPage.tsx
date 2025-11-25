/**
 * Modbus 网关管理页面
 * 管理 Modbus TCP/RTU 网关设备
 */

import React, { useState, useMemo } from 'react'
import { BaseGatewayList, GatewayDetailDrawer, type BaseGateway } from '../components/GatewayBase'
import { Tag, Button, Space, Divider, message } from 'antd'
import { EditOutlined, MoreOutlined } from '@ant-design/icons'
import { useProductOptions, useDeviceGroupOptions, useProtocolConfig, AssignUserModal, modbusApi, apiClient } from '@shared'
import { showErrorMessage } from '@/shared'
import type { TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface ModbusGateway extends BaseGateway {
  uid?: string
  config?: {
    type?: 'TCP' | 'RTU'
    ip?: string
    port?: number
    serialPort?: string
    [key: string]: any
  }
}

// 列配置（精简版）
const getColumns = (): TableColumn<ModbusGateway>[] => [
  {
    key: 'name',
    title: '网关名称',
    dataIndex: 'name',
    width: 200,
    render: (text: string) => (
      <span style={{ fontWeight: 500 }}>{text}</span>
    )
  },
  {
    key: 'deviceSn',
    title: '网关编号',
    dataIndex: 'deviceSn',
    width: 180,
    render: (text: string) => (
      <Tag color="orange">{text}</Tag>
    )
  },
  {
    key: 'deviceGroupName',
    title: '所属分组',
    dataIndex: 'deviceGroupName',
    width: 150
  },
  {
    key: 'status',
    title: '网关状态',
    dataIndex: 'status',
    width: 120,
    align: 'center',
    render: (status: string) => (
      <span className={`status-tag ${status === 'online' ? 'enabled' : 'disabled'}`}>
        {status === 'online' ? '在线' : '离线'}
      </span>
    )
  },
  {
    key: 'switchTime',
    title: '上/下线时间',
    dataIndex: 'switchTime',
    width: 180
  },
  {
    key: 'userName',
    title: '所属用户',
    dataIndex: 'userName',
    width: 150
  }
]

const ModbusGatewayPage: React.FC = () => {
  // 详情抽屉状态
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [selectedGateway, setSelectedGateway] = useState<ModbusGateway | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  // 分配用户弹窗状态
  const [assignUserVisible, setAssignUserVisible] = useState(false)
  
  const [selectedProductId, setSelectedProductId] = useState<string | number | undefined>()

  // 动态加载产品列表（过滤网关类型）
  const { productOptions, loading: productLoading } = useProductOptions({ 
    deviceType: 'Gateway' 
  })

  // 动态加载设备分组
  const { groupOptions, loading: groupLoading } = useDeviceGroupOptions()

  // 动态加载协议配置
  const { protocolFields, hasProtocolConfig } = useProtocolConfig({
    productId: selectedProductId,
    type: 'gateway'
  })

  // ==================== 事件处理 ====================

  const handleShowMore = (record: ModbusGateway) => {
    setSelectedGateway(record)
    setDrawerVisible(true)
  }

  const handleCloseDrawer = () => {
    setDrawerVisible(false)
    setSelectedGateway(null)
  }

  const handleAssignUser = (gateway: ModbusGateway) => {
    setSelectedGateway(gateway)
    setAssignUserVisible(true)
  }

  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    try {
      await modbusApi.saveOrUpdate({
        id: selectedGateway!.id,
        createBy: userId
      })
      message.success('分配用户成功')
      setAssignUserVisible(false)
      setDrawerVisible(false)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      console.error('分配用户失败:', error)
      showErrorMessage(message, error, '分配用户失败')
    }
  }

  const handleDelete = async (id: string | number) => {
    try {
      await modbusApi.delete([id])  // 传递数组参数
      message.success('删除成功')
      setDrawerVisible(false)
      setSelectedGateway(null)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      console.error('删除Modbus网关失败:', error)
      showErrorMessage(message, error, '删除失败')
    }
  }

  // 搜索字段配置
  const searchFields: SearchFieldConfig[] = [
    {
      name: 'name',
      label: '网关名称',
      type: 'input',
      placeholder: '请输入网关名称'
    },
    {
      name: 'deviceSn',
      label: '网关编号',
      type: 'input',
      placeholder: '请输入网关编号'
    },
    {
      name: 'status',
      label: '状态',
      type: 'select',
      options: [
        { label: '在线', value: 'online' },
        { label: '离线', value: 'offline' }
      ]
    }
  ]

  // 基础表单字段配置
  const baseFormFields: FormFieldConfig[] = useMemo(() => [
    {
      name: 'name',
      label: '网关名称',
      type: 'input',
      required: true,
      rules: [{ required: true, message: '请输入网关名称' }],
      maxLength: 12
    },
    {
      name: 'productId',
      label: '所属产品',
      type: 'select',
      required: true,
      placeholder: '请选择所属产品',
      options: productOptions,
      loading: productLoading,
      onChange: (value: string | number) => setSelectedProductId(value)
    },
    {
      name: 'deviceSn',
      label: '网关编号',
      type: 'input',
      required: true,
      rules: [{ required: true, message: '请输入网关编号' }],
      maxLength: 32
    },
    {
      name: 'deviceGroupId',
      label: '所属分组',
      type: 'treeSelect',
      placeholder: '请选择所属分组',
      treeData: groupOptions,
      loading: groupLoading
    },
    {
      name: 'address',
      label: '设备地址',
      type: 'input',
      placeholder: '请输入地址',
      maxLength: 100
    }
  ], [productOptions, productLoading, groupOptions, groupLoading])

  const formFields = useMemo(() => {
    const fields = [...baseFormFields]
    if (hasProtocolConfig && protocolFields.length > 0) {
      fields.push({
        name: 'protocol-divider',
        label: '',
        type: 'divider',
        dividerText: 'Modbus网关配置（重连后生效）'
      } as any)
      fields.push(...protocolFields)
    }
    return fields
  }, [baseFormFields, protocolFields, hasProtocolConfig])

  // 自定义操作列渲染
  const renderActions = (record: ModbusGateway, actions: { onEdit: (record: ModbusGateway) => void }) => (
    <Space split={<Divider type="vertical" />}>
      <Button
        type="link"
        size="small"
        icon={<EditOutlined />}
        onClick={() => actions.onEdit(record)}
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

  return (
    <>
      <BaseGatewayList<ModbusGateway>
        key={refreshKey}
        title="Modbus网关管理"
        description="管理Modbus TCP/RTU网关设备，支持工业设备通信"
        endpoint="/iot/modbus"
        columns={getColumns()}
        searchFields={searchFields}
        formFields={formFields}
        customActionRender={renderActions}
        api={{
          list: (params?: any) => {
            // ⚠️ 重要：确保只查询网关类型的设备 (deviceType=Gateway)
            return apiClient.get('/iot/modbus/view', { 
              params: { ...params, deviceType: 'Gateway' } 
            })
          },
          create: modbusApi.saveOrUpdate,
          update: modbusApi.saveOrUpdate,
          delete: modbusApi.delete
        }}
      />

      {/* 详情抽屉 */}
      <GatewayDetailDrawer<ModbusGateway>
        visible={drawerVisible}
        onClose={handleCloseDrawer}
        gateway={selectedGateway}
        title="Modbus网关详情"
        gatewayType="Modbus"
        onAssignUser={handleAssignUser}
        onDelete={handleDelete}
      />

      {/* 分配用户弹窗 */}
      <AssignUserModal
        visible={assignUserVisible}
        entity={selectedGateway}
        entityType="Modbus网关"
        entityFields={[
          { label: '网关编号', value: selectedGateway?.deviceSn }
        ]}
        currentUser={selectedGateway?.userName}
        onOk={handleAssignUserSubmit}
        onCancel={() => setAssignUserVisible(false)}
      />
    </>
  )
}

export default ModbusGatewayPage
