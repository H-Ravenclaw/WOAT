/**
 * 事件模型Tab
 */

import React from 'react'
import { Table, Button, Space, Popconfirm, Tag } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import type { ModelApi } from '../../types'

interface EventTabProps {
  eventList: ModelApi[]
  deviceType?: string  // 设备类型
  onAdd: () => void
  onEdit: (record: ModelApi) => void
  onDelete: (id: string | number) => void
  onSetAsOnlineStatus: (record: ModelApi) => void  // 设置为在线状态
  onRefresh: () => void
}

export const EventTab: React.FC<EventTabProps> = ({
  eventList,
  deviceType,
  onAdd,
  onEdit,
  onDelete,
  onSetAsOnlineStatus,
  onRefresh
}) => {
  const columns = [
    { title: '事件名称', dataIndex: 'name', key: 'name', width: 200 },
    { title: '接口代码', dataIndex: 'code', key: 'code', width: 200 },
    { title: '指令代码', dataIndex: 'direct', key: 'direct', width: 160 },
    { 
      title: '触发方式', 
      dataIndex: 'triggerMode', 
      key: 'triggerMode', 
      width: 100,
      render: (value: string) => value === 'active' ? '主动触发' : '被动触发'
    },
    { 
      title: '是否调试', 
      dataIndex: 'debug', 
      key: 'debug', 
      width: 80,
      render: (value: boolean) => (
        <Tag color={value ? 'blue' : 'default'}>{value ? '是' : '否'}</Tag>
      )
    },
    { 
      title: '状态位', 
      dataIndex: 'asStatus', 
      key: 'asStatus', 
      width: 80,
      render: (value: boolean) => (
        <Tag color={value ? 'success' : 'default'}>{value ? '是' : '否'}</Tag>
      )
    },
    { 
      title: '事件说明', 
      dataIndex: 'remark', 
      key: 'remark', 
      ellipsis: true, 
      width: 220 
    },
    { 
      title: '操作', 
      key: 'action', 
      fixed: 'right' as const,
      width: 200,
      render: (_: any, record: ModelApi) => (
        <Space size="small">
          {/* 点位控制的网关子设备才显示在线状态按钮 */}
          {deviceType === 'Child' && (
            <Popconfirm
              title="确认将此接口作为上报在线离线状态接口?"
              description="声明此接口将用于上报设备的在线、离线等状态"
              onConfirm={() => onSetAsOnlineStatus(record)}
              disabled={record.asStatus}
            >
              <Button type="link" size="small" disabled={record.asStatus}>
                在线状态
              </Button>
            </Popconfirm>
          )}
          <Button type="link" size="small" onClick={() => onEdit(record)}>编辑</Button>
          <Popconfirm
            title="确认删除此事件？"
            onConfirm={() => onDelete(record.id!)}
          >
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>
            新增事件
          </Button>
          <Button onClick={onRefresh}>
            刷新
          </Button>
        </Space>
      </div>
      <Table
        columns={columns}
        dataSource={eventList}
        size="small"
        rowKey="id"
        pagination={false}
        scroll={{ x: 1080 }}
      />
    </>
  )
}
