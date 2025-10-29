/**
 * 事件源管理页面
 * 参考 demo 项目的 iot/eventSource 功能
 */

import React, { useState } from 'react'
import { AdminPageWrapper } from '@shared'
import { Button, Space, Tag, Switch, Badge, App } from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'

interface EventSource {
  id: string | number
  name: string
  type: string
  typeName?: string
  cron?: string
  productIds?: (string | number)[]
  productNames?: string[]
  deviceGroupIds?: (string | number)[]
  deviceGroupNames?: string[]
  status: 'enabled' | 'disabled'
  statusName?: string
  reason?: string
  hasBindLinkage?: boolean
  tenantName?: string
  userName?: string
  createTime?: string
  updateTime?: string
}

const EventSourcePage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<EventSource[]>([])

  const columns: ColumnsType<EventSource> = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
      )
    },
    {
      title: '源类型',
      dataIndex: 'typeName',
      key: 'type',
      width: 120,
      render: (text: string) => (
        <Tag color="blue">{text || '-'}</Tag>
      )
    },
    {
      title: '采集周期',
      dataIndex: 'cron',
      key: 'cron',
      width: 150,
      render: (text: string) => text || '-'
    },
    {
      title: '产品列表',
      dataIndex: 'productNames',
      key: 'productNames',
      width: 200,
      render: (names: string[]) => (
        names && names.length > 0 ? (
          <Space wrap size="small">
            {names.slice(0, 2).map((name, idx) => (
              <Tag key={idx} color="cyan">{name}</Tag>
            ))}
            {names.length > 2 && (
              <Tag color="default">+{names.length - 2}</Tag>
            )}
          </Space>
        ) : '-'
      )
    },
    {
      title: '设备组',
      dataIndex: 'deviceGroupNames',
      key: 'deviceGroupNames',
      width: 200,
      render: (names: string[]) => (
        names && names.length > 0 ? (
          <Space wrap size="small">
            {names.slice(0, 2).map((name, idx) => (
              <Tag key={idx} color="purple">{name}</Tag>
            ))}
            {names.length > 2 && (
              <Tag color="default">+{names.length - 2}</Tag>
            )}
          </Space>
        ) : '-'
      )
    },
    {
      title: '失败原因',
      dataIndex: 'reason',
      key: 'reason',
      width: 220,
      ellipsis: true,
      render: (text: string) => text || '-'
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180
    },
    {
      title: '所属用户',
      dataIndex: 'userName',
      key: 'userName',
      width: 100,
      fixed: 'right',
      render: (text: string) => text || '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      fixed: 'right',
      align: 'center',
      render: (status: string, record: EventSource) => {
        const isEnabled = status === 'enabled'
        return (
          <Badge 
            status={isEnabled ? 'processing' : 'default'} 
            color={isEnabled ? '#87d068' : undefined}
            text={isEnabled ? '启用' : '停用'} 
          />
        )
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record: EventSource) => (
        <Space size="small">
          <Button 
            type="link" 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            修改
          </Button>
          <Button 
            type="link" 
            size="small"
            onClick={() => handleToggleStatus(record)}
          >
            {record.status === 'enabled' ? '停用' : '启用'}
          </Button>
          <Button 
            type="link" 
            size="small" 
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          >
            删除
          </Button>
        </Space>
      )
    }
  ]

  const handleEdit = (record: EventSource) => {
    message.info('编辑功能开发中')
  }

  const handleDelete = (record: EventSource) => {
    message.info('删除功能开发中')
  }

  const handleToggleStatus = (record: EventSource) => {
    message.info('切换状态功能开发中')
  }

  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => message.info('新增功能开发中')}
      >
        新增事件源
      </Button>
      <Button
        icon={<ReloadOutlined />}
        onClick={() => message.info('刷新功能开发中')}
      >
        刷新
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="事件源管理" 
      description="配置事件源，用于触发场景联动规则"
      headerActions={headerActions}
    >
      <div style={{ padding: '24px', background: '#fff' }}>
        <p>事件源管理功能开发中...</p>
        <p>参考 demo 项目：/iot/eventSource</p>
      </div>
    </AdminPageWrapper>
  )
}

export default EventSourcePage

