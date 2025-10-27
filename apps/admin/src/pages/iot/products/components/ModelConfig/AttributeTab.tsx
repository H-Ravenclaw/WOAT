/**
 * 属性模型Tab
 */

import React from 'react'
import { Table, Button, Space, Tag, Switch, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ModelAttribute } from '../../types'

interface AttributeTabProps {
  attrList: ModelAttribute[]
  onAdd: () => void
  onEdit: (record: ModelAttribute) => void
  onDelete: (id: string | number) => void
  onToggleCtrlStatus: (record: ModelAttribute) => void
  onRefresh: () => void
}

export const AttributeTab: React.FC<AttributeTabProps> = ({
  attrList,
  onAdd,
  onEdit,
  onDelete,
  onToggleCtrlStatus,
  onRefresh
}) => {
  const columns = [
    { 
      title: '属性名称', 
      dataIndex: 'name', 
      key: 'name', 
      width: 120,
      fixed: 'left' as const
    },
    { 
      title: '属性字段', 
      dataIndex: 'field', 
      key: 'field', 
      width: 120 
    },
    {
      title: '属性来源',
      dataIndex: 'origin',
      key: 'origin',
      width: 100,
      render: (text: string) => {
        const originMap: Record<string, { color: string; text: string }> = {
          Protocol: { color: 'purple', text: '协议' },
          Custom: { color: 'blue', text: '自定义' }
        }
        const config = originMap[text] || { color: 'default', text: text || '自定义' }
        return <Tag color={config.color}>{config.text}</Tag>
      }
    },
    { 
      title: '默认值', 
      dataIndex: 'defaultValue', 
      key: 'defaultValue', 
      width: 100,
      render: (text: string) => text || '-'
    },
    { 
      title: '数据类型', 
      dataIndex: 'dataType', 
      key: 'dataType', 
      width: 100,
      render: (text: string) => text || '-'
    },
    { 
      title: '属性类型',
      dataIndex: 'attrType',
      key: 'attrType',
      width: 100,
      render: (text: string) => {
        const typeMap: Record<string, { color: string; text: string }> = {
          R: { color: 'blue', text: '只读' },
          W: { color: 'orange', text: '只写' },
          RW: { color: 'green', text: '读写' }
        }
        const config = typeMap[text] || { color: 'default', text: text }
        return <Tag color={config.color}>{config.text}</Tag>
      }
    },
    {
      title: '控制属性',
      dataIndex: 'ctrlStatus',
      key: 'ctrlStatus',
      width: 100,
      render: (status: boolean, record: ModelAttribute) => (
        <Switch
          checked={status}
          disabled={record.attrType === 'R'}
          onChange={() => onToggleCtrlStatus(record)}
          size="small"
        />
      )
    },
    { 
      title: '单位', 
      dataIndex: 'unit', 
      key: 'unit', 
      width: 80,
      render: (text: string) => text || '-'
    },
    {
      title: '精度',
      dataIndex: 'accuracy',
      key: 'accuracy',
      width: 80,
      render: (text: number) => text !== undefined ? text : '-'
    },
    {
      title: '增益',
      dataIndex: 'gain',
      key: 'gain',
      width: 80,
      render: (text: number) => text !== undefined ? text : '-'
    },
    {
      title: '解析器',
      dataIndex: 'resolver',
      key: 'resolver',
      width: 120,
      render: (text: string) => {
        if (!text) return '-'
        return text === 'DEFAULT' ? '默认' : text
      }
    },
    {
      title: '属性说明',
      dataIndex: 'remark',
      key: 'remark',
      width: 150,
      ellipsis: true,
      render: (text: string) => text || '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: ModelAttribute) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            disabled={record.origin === 'Protocol'}
            onClick={() => onEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除此属性？"
            onConfirm={() => onDelete(record.id)}
            disabled={record.origin === 'Protocol'}
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={record.origin === 'Protocol'}
            >
              删除
            </Button>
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
            新增属性
          </Button>
          <Button onClick={onRefresh}>
            刷新
          </Button>
        </Space>
      </div>
      <Table
        columns={columns}
        dataSource={attrList}
        size="small"
        rowKey="id"
        pagination={false}
        scroll={{ x: 1600 }}
        loading={false}
      />
    </>
  )
}
