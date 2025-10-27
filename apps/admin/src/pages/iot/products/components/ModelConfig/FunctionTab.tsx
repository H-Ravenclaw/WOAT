/**
 * 功能模型Tab
 */

import React from 'react'
import { Table, Button, Space, Popconfirm, Tag } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import type { ModelApi } from '../../types'

interface FunctionTabProps {
  funcList: ModelApi[]
  onAdd: () => void
  onEdit: (record: ModelApi) => void
  onDelete: (id: string | number) => void
  onSetAsStatus: (record: ModelApi) => void
  onRefresh: () => void
}

export const FunctionTab: React.FC<FunctionTabProps> = ({
  funcList,
  onAdd,
  onEdit,
  onDelete,
  onSetAsStatus,
  onRefresh
}) => {
  const columns = [
    { title: '功能名称', dataIndex: 'name', key: 'name', width: 200 },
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
      title: '功能说明', 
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
          {record.triggerMode === 'passive' && record.funcType === 'W' && (
            <Popconfirm
              title="确认将此接口作为控制设备开/关等接口?"
              description="声明此接口将用于控制设备的开启、关闭等"
              onConfirm={() => onSetAsStatus(record)}
              disabled={record.asStatus}
            >
              <Button type="link" size="small" disabled={record.asStatus}>
                控制状态
              </Button>
            </Popconfirm>
          )}
          <Button type="link" size="small" onClick={() => onEdit(record)}>编辑</Button>
          <Popconfirm
            title="确认删除此功能？"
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
            新增功能
          </Button>
          <Button onClick={onRefresh}>
            刷新
          </Button>
        </Space>
      </div>
      <Table
        columns={columns}
        dataSource={funcList}
        size="small"
        rowKey="id"
        pagination={false}
        scroll={{ x: 1080 }}
      />
    </>
  )
}
