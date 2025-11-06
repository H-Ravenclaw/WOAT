/**
 * 产品管理配置
 * 用于 SmartCrudPage 的配置对象
 */

import React from 'react'
import { Badge, Tag, Button, Space, Popconfirm } from 'antd'
import { 
  SettingOutlined, 
  ApiOutlined, 
  AppstoreOutlined,
  PoweroffOutlined,
  CheckCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  UserSwitchOutlined
} from '@ant-design/icons'
import { 
  PRODUCT_TYPES, 
  DEVICE_TYPES, 
  CONTROL_MODES, 
  TRANSPORT_PROTOCOLS, 
  PRODUCT_STATUS 
} from '../../constants/iot'
import type { TableColumn, SearchFieldConfig, FormFieldConfig } from '../../types'

// 表格列配置
export const getProductColumns = (handlers: any): any[] => [
  {
    title: '产品名称',
    dataIndex: 'name',
    key: 'name',
    width: 150,
    render: (text: string, record: any) => (
      <Button type="link" onClick={() => handlers.onShowDetails?.(record)}>
        {text}
      </Button>
    )
  },
  {
    title: '产品代码',
    dataIndex: 'code',
    key: 'code',
    width: 120
  },
  {
    title: '产品类型',
    dataIndex: 'type',
    key: 'type',
    width: 100,
    render: (type: string) => {
      const config = PRODUCT_TYPES.find(t => t.value === type)
      return <Tag color={type === 'gateway' ? 'blue' : 'green'}>
        {config?.label || type}
      </Tag>
    }
  },
  {
    title: '设备类型',
    dataIndex: 'deviceTypeName',
    key: 'deviceTypeName',
    width: 100,
    render: (text: string, record: any) => {
      const type = DEVICE_TYPES.find(t => t.value === record.deviceType)
      return type?.label || text || '-'
    }
  },
  {
    title: '协议',
    dataIndex: 'protocolName',
    key: 'protocolName',
    width: 120,
    ellipsis: true
  },
  {
    title: '网关',
    dataIndex: 'gatewayName',
    key: 'gatewayName',
    width: 120,
    ellipsis: true,
    render: (text: string) => text || '-'
  },
  {
    title: '设备数',
    dataIndex: 'deviceCount',
    key: 'deviceCount',
    width: 80,
    align: 'center',
    render: (count: number) => (
      <Badge count={count} showZero overflowCount={999} />
    )
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
    render: (status: string) => {
      const config = PRODUCT_STATUS.find(s => s.value === status)
      return (
        <Tag color={config?.color}>
          {config?.label || status}
        </Tag>
      )
    }
  },
  {
    title: '归属用户',
    dataIndex: 'userName',
    key: 'userName',
    width: 100,
    render: (text: string, record: any) => (
      <Button 
        type="link" 
        size="small"
        icon={<UserSwitchOutlined />}
        onClick={() => handlers.onAssignUser?.(record)}
      >
        {text || '分配'}
      </Button>
    )
  },
  {
    title: '操作',
    key: 'actions',
    width: 280,
    fixed: 'right',
    render: (_: any, record: any) => (
      <Space size="small" wrap>
        <Button
          type="link"
          size="small"
          icon={<SettingOutlined />}
          onClick={() => handlers.onModelConfig?.(record)}
        >
          配置物模型
        </Button>
        <Button
          type="link"
          size="small"
          icon={<ApiOutlined />}
          onClick={() => handlers.onShowDetails?.(record)}
        >
          详情
        </Button>
        {record.status === 'enabled' ? (
          <Popconfirm
            title="确定要禁用该产品吗？"
            onConfirm={() => handlers.onToggleStatus?.(record)}
          >
            <Button type="link" size="small" danger icon={<PoweroffOutlined />}>
              禁用
            </Button>
          </Popconfirm>
        ) : (
          <Popconfirm
            title="确定要启用该产品吗？"
            onConfirm={() => handlers.onToggleStatus?.(record)}
          >
            <Button type="link" size="small" icon={<CheckCircleOutlined />}>
              启用
            </Button>
          </Popconfirm>
        )}
        <Button
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => handlers.onEdit?.(record)}
        >
          编辑
        </Button>
        <Popconfirm
          title="确定要删除该产品吗？"
          onConfirm={() => handlers.onDelete?.(record.id)}
        >
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>
      </Space>
    )
  }
]

// 搜索字段配置
export const productSearchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '产品名称',
    type: 'input',
    placeholder: '请输入产品名称'
  },
  {
    name: 'code',
    label: '产品代码',
    type: 'input',
    placeholder: '请输入产品代码'
  },
  {
    name: 'type',
    label: '产品类型',
    type: 'select',
    placeholder: '请选择产品类型',
    options: PRODUCT_TYPES
  },
  {
    name: 'status',
    label: '状态',
    type: 'select',
    placeholder: '请选择状态',
    options: PRODUCT_STATUS
  }
]

// 表单字段配置
export const productFormFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '产品名称',
    type: 'input',
    required: true,
    placeholder: '请输入产品名称',
    rules: [
      { required: true, message: '请输入产品名称' },
      { max: 20, message: '最多20个字符' }
    ]
  },
  {
    name: 'code',
    label: '产品代码',
    type: 'input',
    required: true,
    placeholder: '请输入产品代码',
    disabledOnEdit: true,
    rules: [
      { required: true, message: '请输入产品代码' },
      { 
        pattern: /^[a-zA-Z][a-zA-Z0-9-_]{5,35}$/,
        message: '只能用6位以上字符[a-zA-Z0-9-_]且以字母开头'
      }
    ]
  },
  {
    name: 'type',
    label: '产品类型',
    type: 'select',
    required: true,
    placeholder: '请选择产品类型',
    options: PRODUCT_TYPES,
    rules: [{ required: true, message: '请选择产品类型' }]
  },
  {
    name: 'deviceType',
    label: '设备类型',
    type: 'select',
    required: true,
    placeholder: '请选择设备类型',
    options: DEVICE_TYPES,
    rules: [{ required: true, message: '请选择设备类型' }]
  },
  {
    name: 'productTypeId',
    label: '所属类型',
    type: 'treeSelect',
    required: true,
    placeholder: '请选择所属类型',
    labelField: 'name',
    valueField: 'id',
    rules: [{ required: true, message: '请选择所属类型' }]
  },
  {
    name: 'protocolId',
    label: '协议驱动',
    type: 'select',
    required: true,
    placeholder: '请选择协议驱动',
    rules: [{ required: true, message: '请选择协议驱动' }]
  },
  {
    name: 'gatewayId',
    label: '所属网关',
    type: 'select',
    placeholder: '请选择所属网关'
  },
  {
    name: 'ctrlMode',
    label: '控制模式',
    type: 'select',
    placeholder: '请选择控制模式',
    options: CONTROL_MODES
  },
  {
    name: 'transportProtocol',
    label: '传输协议',
    type: 'select',
    placeholder: '请选择传输协议',
    options: TRANSPORT_PROTOCOLS
  },
  {
    name: 'remark',
    label: '产品说明',
    type: 'textarea',
    placeholder: '请输入产品说明',
    rules: [{ max: 200, message: '最多200个字符' }]
  }
]
