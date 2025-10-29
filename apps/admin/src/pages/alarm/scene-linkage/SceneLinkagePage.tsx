/**
 * 场景联动管理页面
 * 参考 demo 项目的 iot/linkage 功能
 */

import React, { useState } from 'react'
import { AdminPageWrapper } from '@shared'
import { Button, Space, Tag, Badge, App, Drawer } from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
  SettingOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'

interface SceneLinkage {
  id: string | number
  name: string
  eventSourceId?: string | number
  eventSourceName?: string
  eventSourceStatus?: string
  eventSourceStatusName?: string
  status: 'enabled' | 'disabled'
  statusName?: string
  tenantName?: string
  userName?: string
  createTime?: string
  updateTime?: string
}

const SceneLinkagePage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<SceneLinkage[]>([])
  const [ruleDrawerVisible, setRuleDrawerVisible] = useState(false)
  const [selectedLinkage, setSelectedLinkage] = useState<SceneLinkage | null>(null)

  const columns: ColumnsType<SceneLinkage> = [
    {
      title: '场景名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
      )
    },
    {
      title: '所属事件源',
      dataIndex: 'eventSourceName',
      key: 'eventSourceName',
      width: 180,
      render: (text: string) => (
        <Tag color="blue">{text || '-'}</Tag>
      )
    },
    {
      title: '事件源状态',
      dataIndex: 'eventSourceStatusName',
      key: 'eventSourceStatusName',
      width: 120,
      render: (text: string, record: SceneLinkage) => {
        const isEnabled = record.eventSourceStatus === 'enabled'
        return (
          <Badge 
            status={isEnabled ? 'processing' : 'default'} 
            text={text || '-'} 
          />
        )
      }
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
      dataIndex: 'statusName',
      key: 'status',
      width: 100,
      fixed: 'right',
      align: 'center',
      render: (text: string, record: SceneLinkage) => {
        const isEnabled = record.status === 'enabled'
        return (
          <Badge 
            status={isEnabled ? 'processing' : 'default'} 
            color={isEnabled ? '#87d068' : undefined}
            text={text || (isEnabled ? '启用' : '停用')} 
          />
        )
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      fixed: 'right',
      render: (_, record: SceneLinkage) => (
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
            icon={<SettingOutlined />}
            onClick={() => handleOpenRuleConfig(record)}
          >
            规则配置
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

  const handleEdit = (record: SceneLinkage) => {
    message.info('编辑功能开发中')
  }

  const handleDelete = (record: SceneLinkage) => {
    message.info('删除功能开发中')
  }

  const handleToggleStatus = (record: SceneLinkage) => {
    message.info('切换状态功能开发中')
  }

  const handleOpenRuleConfig = (record: SceneLinkage) => {
    setSelectedLinkage(record)
    setRuleDrawerVisible(true)
  }

  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => message.info('新增功能开发中')}
      >
        新增场景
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
    <>
      <AdminPageWrapper 
        title="场景联动管理" 
        description="配置场景联动规则，设置触发条件和执行动作"
        headerActions={headerActions}
      >
        <div style={{ padding: '24px', background: '#fff' }}>
          <p>场景联动管理功能开发中...</p>
          <p>参考 demo 项目：/iot/linkage</p>
        </div>
      </AdminPageWrapper>

      <Drawer
        title="场景联动规则配置"
        width="100%"
        open={ruleDrawerVisible}
        onClose={() => setRuleDrawerVisible(false)}
      >
        <div style={{ padding: '24px' }}>
          <p>规则配置功能开发中...</p>
          <p>这里将实现复杂的条件和动作配置界面</p>
        </div>
      </Drawer>
    </>
  )
}

export default SceneLinkagePage

