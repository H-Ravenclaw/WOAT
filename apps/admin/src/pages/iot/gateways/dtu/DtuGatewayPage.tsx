/**
 * DTU 网关管理页面
 * 管理 DTU 网关设备及其子设备（Modbus RTU）
 */

import React, { useMemo, useState } from 'react'
import { BaseGatewayList, useMapSelector, GatewayDetailDrawer } from '../components/GatewayBase'
import { Tag, Input, Button, Space, Divider, message } from 'antd'
import { EnvironmentOutlined, EditOutlined, MoreOutlined } from '@ant-design/icons'
import { 
  useDeviceGroupOptions, 
  useProtocolConfig, 
  MapSelector,
  AssignUserModal,
  dtuApi,
  apiClient
} from '@shared'
import { showErrorMessage } from '@/shared'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import type { TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import type { DtuGateway } from './types'

// ==================== 列配置 ====================

const getColumns = (): TableColumn<DtuGateway>[] => [
  {
    key: 'name',
    title: '网关名称',
    dataIndex: 'name',
    render: (text: string) => (
      <span style={{ fontWeight: 500 }}>{text}</span>
    )
  },
  {
    key: 'deviceSn',
    title: 'DTU编号',
    dataIndex: 'deviceSn',
    render: (text: string) => (
      <Tag color="cyan">{text}</Tag>
    )
  },
  {
    key: 'deviceGroupName',
    title: '所属分组',
    dataIndex: 'deviceGroupName',
  },
  {
    key: 'status',
    title: '网关状态',
    dataIndex: 'status',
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
  },
  {
    key: 'userName',
    title: '所属用户',
    dataIndex: 'userName',
  }
]

// ==================== 主组件 ====================

const DtuGatewayPage: React.FC = () => {
  // 详情抽屉状态
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [selectedGateway, setSelectedGateway] = useState<DtuGateway | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  // 分配用户弹窗状态
  const [assignUserVisible, setAssignUserVisible] = useState(false)

  // 地图选择器
  const { 
    mapVisible,
    setMapVisible,
    mapCenter, 
    handleMapSelect, 
    handleCloseMap, 
    handleOpenMap
  } = useMapSelector()

  // 动态加载设备分组
  const { groupOptions, loading: groupLoading } = useDeviceGroupOptions()

  // 动态加载协议配置（使用固定产品ID: 61）
  const { protocolFields, hasProtocolConfig } = useProtocolConfig({
    productId: 61,
    type: 'gateway'
  })

  // ==================== 事件处理 ====================

  // 打开详情抽屉
  const handleShowMore = (record: DtuGateway) => {
    setSelectedGateway(record)
    setDrawerVisible(true)
  }

  // 关闭详情抽屉
  const handleCloseDrawer = () => {
    setDrawerVisible(false)
    setSelectedGateway(null)
  }

  // 分配用户
  const handleAssignUser = (gateway: DtuGateway) => {
    setSelectedGateway(gateway)
    setAssignUserVisible(true)
  }

  // 提交分配用户
  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    try {
      if (!selectedGateway) return

      const payload = {
        ...selectedGateway,
        deviceGroupId: selectedGateway.deviceGroupId ?? null,
        address: selectedGateway.address ?? null,
        lon: selectedGateway.lon ?? null,
        lat: selectedGateway.lat ?? null,
        config: selectedGateway.config || { dataFormat: 'ABCD' },
        remark: (selectedGateway as any).remark ?? null,
        createBy: userId
      }

      await dtuApi.saveOrUpdate(payload)
      message.success('分配用户成功')
      setAssignUserVisible(false)
      setDrawerVisible(false)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      console.error('分配用户失败:', error)
      showErrorMessage(message, error, '分配用户失败')
    }
  }

  // 删除网关
  const handleDelete = async (id: string | number) => {
    try {
      await dtuApi.delete([id])  // 传递数组参数
      message.success('删除成功')
      setDrawerVisible(false)
      setSelectedGateway(null)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      console.error('删除网关失败:', error)
      showErrorMessage(message, error, '删除失败')
    }
  }


  // ==================== 搜索字段配置 ====================

  const searchFields: SearchFieldConfig[] = [
    {
      name: 'name',
      label: '网关名称',
      type: 'input',
      placeholder: '请输入网关名称'
    },
    {
      name: 'deviceSn',
      label: 'DTU编号',
      type: 'input',
      placeholder: '请输入DTU编号'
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
      name: 'status',
      label: '网关状态',
      type: 'select',
      placeholder: '请选择状态',
      options: [
        { label: '在线', value: 'online' },
        { label: '离线', value: 'offline' }
      ]
    }
  ]

  // ==================== 表单字段配置 ====================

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
      label: '',
      type: 'hidden',
      initialValue: 61
    },
    {
      name: 'deviceSn',
      label: 'DTU编号',
      type: 'input',
      required: true,
      rules: [
        { required: true, message: '请输入DTU编号' },
        { max: 32, message: 'DTU编号最多32个字符' }
      ],
      maxLength: 32,
      tooltip: '必须和DTU配置项(注册内容)一致'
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
      label: '网关地址',
      type: 'custom',
      render: (field: any, form: any) => {
        return (
          <Input 
            readOnly 
            placeholder="请通过地图选择地址"
            style={{ cursor: 'pointer' }}
            onClick={() => handleOpenMap(form)}
            addonAfter={
              <span 
                style={{ cursor: 'pointer', color: '#1890ff', display: 'flex', alignItems: 'center', gap: '4px' }}
                onClick={(e) => {
                  e.stopPropagation()
                  handleOpenMap(form)
                }}
              >
                <EnvironmentOutlined /> 地图
              </span>
            }
          />
        )
      }
    },
    {
      name: 'lon',
      label: '经度',
      type: 'hidden'
    },
    {
      name: 'lat',
      label: '纬度',
      type: 'hidden'
    }
  ], [groupOptions, groupLoading, handleOpenMap])

  // 合并基础字段 + 动态协议配置字段
  const formFields = useMemo(() => {
    const fields = [...baseFormFields]
    
    // 如果有协议配置，在地址字段后添加分隔符和协议配置字段
    if (hasProtocolConfig && protocolFields.length > 0) {
      fields.push({
        name: 'protocol-divider',
        label: '',
        type: 'divider',
        dividerText: 'DTU网关配置（重连后生效）'
      } as any)
      
      fields.push(...protocolFields)
    }
    
    return fields
  }, [baseFormFields, protocolFields, hasProtocolConfig])

  // 自定义操作列渲染
  const renderActions = (record: DtuGateway, actions: { onEdit: (record: DtuGateway) => void }) => (
    <Space split={<Divider type="vertical" />}>
      <PermissionButton
        type="link"
        size="small"
        icon={<EditOutlined />}
        onClick={() => actions.onEdit(record)}
        permission="gateways-dtu:edit"
      >
        编辑
      </PermissionButton>
      <PermissionWrapper permissions={['gateways-dtu:view']}>
        <Button
          type="link"
          size="small"
          icon={<MoreOutlined />}
          onClick={() => handleShowMore(record)}
        >
          更多
        </Button>
      </PermissionWrapper>
    </Space>
  )

  return (
    <>
      <BaseGatewayList<DtuGateway>
        key={refreshKey}
        title="DTU网关管理"
        description="管理DTU网关设备，通过Modbus RTU协议进行串口通信"
        endpoint="/iot/dtu"
        columns={getColumns()}
        searchFields={searchFields}
        formFields={formFields}
        customActionRender={renderActions}
        api={{
          list: (params?: any) => {
            // ⚠️ 重要：确保只查询网关类型的设备 (deviceType=Gateway)
            return apiClient.get('/iot/dtu/view', { 
              params: { ...params, deviceType: 'Gateway' } 
            })
          },
          create: dtuApi.saveOrUpdate,
          update: dtuApi.saveOrUpdate,
          delete: dtuApi.delete
        }}
      />
      
      {/* 详情抽屉 */}
      <GatewayDetailDrawer<DtuGateway>
        visible={drawerVisible}
        onClose={handleCloseDrawer}
        gateway={selectedGateway}
        title="DTU网关详情"
        gatewayType="DTU"
        onAssignUser={handleAssignUser}
        onDelete={handleDelete}
      />

      {/* 分配用户弹窗 */}
      <AssignUserModal
        visible={assignUserVisible}
        entity={selectedGateway}
        entityType="DTU网关"
        entityFields={[
          { label: 'DTU编号', value: selectedGateway?.deviceSn }
        ]}
        currentUser={selectedGateway?.userName}
        onOk={handleAssignUserSubmit}
        onCancel={() => setAssignUserVisible(false)}
      />

      {/* 地图选择器 */}
      <MapSelector
        visible={mapVisible}
        onClose={handleCloseMap}
        onSelect={handleMapSelect}
        center={mapCenter}
      />
    </>
  )
}

export default DtuGatewayPage

