/**
 * 采集任务管理页面
 * 管理数据采集任务配置和调度
 */

import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper } from '@shared'
import { 
  Button, 
  Space, 
  Tag, 
  Badge, 
  Modal, 
  Form,
  Input,
  Select,
  Table,
  message 
} from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined,
  SettingOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ClockCircleOutlined,
  DatabaseOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import { showErrorMessage } from '@/shared'

interface CollectTask extends BaseEntity {
  name: string
  cron: string
  status: 'run' | 'stop' | 'fail'
  pointGroupId?: string
  pointGroupName?: string
  signalNum?: number
  updateTime?: string
  reason?: string
  remark?: string
  details?: CollectTaskDetail[]
}

interface CollectTaskDetail {
  id: string
  collectTaskId: string
  pointGroupId: string
  pointGroupName: string
  signalNum: number
  storeAction: string
  extend?: any
}

// 状态配置
const statusConfig = {
  run: { color: 'success', text: '运行中', badgeStatus: 'processing' as const },
  stop: { color: 'warning', text: '已停止', badgeStatus: 'warning' as const },
  fail: { color: 'error', text: '失败', badgeStatus: 'error' as const }
}

const columns: TableColumn<CollectTask>[] = [
  {
    key: 'name',
    title: '任务名称',
    dataIndex: 'name',
    width: 180,
    render: (text: string) => (
      <Space>
        <ClockCircleOutlined style={{ color: '#1890ff' }} />
        <span style={{ fontWeight: 500 }}>{text}</span>
      </Space>
    )
  },
  {
    key: 'cron',
    title: '调度规则',
    dataIndex: 'cron',
    width: 150,
    render: (text: string) => (
      <Tag color="blue">{text || '手动触发'}</Tag>
    )
  },
  {
    key: 'pointGroupName',
    title: '点位组',
    dataIndex: 'pointGroupName',
    width: 150
  },
  {
    key: 'signalNum',
    title: '点位数量',
    dataIndex: 'signalNum',
    width: 100,
    align: 'center'
  },
  {
    key: 'updateTime',
    title: '启动/停止时间',
    dataIndex: 'updateTime',
    width: 180
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 100,
    fixed: 'right',
    render: (status: keyof typeof statusConfig) => {
      const config = statusConfig[status] || statusConfig['stop']
      return (
        <Badge status={config.badgeStatus} text={config.text} />
      )
    }
  },
  {
    key: 'reason',
    title: '失败原因',
    dataIndex: 'reason',
    ellipsis: true,
    render: (text: string) => (
      text ? <span style={{ color: '#ff4d4f' }}>{text}</span> : '-'
    )
  },
  {
    key: 'remark',
    title: '说明',
    dataIndex: 'remark',
    ellipsis: true
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '任务名称',
    type: 'input',
    placeholder: '请输入任务名称'
  },
  {
    name: 'status',
    label: '任务状态',
    type: 'select',
    options: [
      { label: '运行中', value: 'run' },
      { label: '已停止', value: 'stop' },
      { label: '失败', value: 'fail' }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '任务名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入任务名称' }]
  },
  {
    name: 'cron',
    label: '调度规则',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入调度规则' }],
    placeholder: '如：0 0/5 * * * ? (每5分钟执行)',
    tooltip: 'Cron表达式，格式：秒 分 时 日 月 周'
  },
  {
    name: 'remark',
    label: '任务说明',
    type: 'textarea',
    rows: 3
  }
]

const CollectTaskListPage: React.FC = () => {
  const [selectedTask, setSelectedTask] = useState<CollectTask | null>(null)
  const [configVisible, setConfigVisible] = useState(false)
  const [detailForm] = Form.useForm()

  // 切换任务状态
  const handleSwitchStatus = (record: CollectTask) => {
    const newStatus = record.status === 'run' ? 'stop' : 'run'
    const action = newStatus === 'run' ? '启动' : '停止'
    
    Modal.confirm({
      title: '任务状态切换',
      content: `确认${action}任务"${record.name}"吗？`,
      icon: newStatus === 'run' ? <PlayCircleOutlined /> : <PauseCircleOutlined />,
      onOk: async () => {
        try {
          // 调用API切换状态
          message.success(`任务已${action}`)
        } catch (error) {
          showErrorMessage(message, error, `${action}失败`)
        }
      }
    })
  }

  // 配置任务详情
  const handleConfig = (record: CollectTask) => {
    setSelectedTask(record)
    setConfigVisible(true)
  }

  // 查看采集数据
  const handleViewData = (record: CollectTask) => {
    // TODO: 跳转到采集数据页面
    message.info(`查看任务 "${record.name}" 的采集数据`)
  }

  // 保存任务详情配置
  const handleSaveDetail = async () => {
    try {
      const values = await detailForm.validateFields()
      message.success('配置保存成功')
      setConfigVisible(false)
    } catch (error) {
      // 验证失败
    }
  }

  // 自定义操作列
  const customActionRender = (record: CollectTask) => (
    <Space size="small">
      <Button
        type="link"
        size="small"
        icon={<SettingOutlined />}
        onClick={() => handleConfig(record)}
      >
        配置
      </Button>
      <Button
        type="link"
        size="small"
        danger={record.status === 'run'}
        onClick={() => handleSwitchStatus(record)}
      >
        {record.status === 'run' ? '停止' : '启动'}
      </Button>
      <Button
        type="link"
        size="small"
        icon={<DatabaseOutlined />}
        onClick={() => handleViewData(record)}
      >
        数据
      </Button>
    </Space>
  )

  // 任务详情配置列
  const detailColumns: TableColumn<CollectTaskDetail>[] = [
    {
      key: 'pointGroupName',
      title: '点位组',
      dataIndex: 'pointGroupName',
      width: 180
    },
    {
      key: 'signalNum',
      title: '点位数量',
      dataIndex: 'signalNum',
      width: 120,
      align: 'center'
    },
    {
      key: 'storeAction',
      title: '存储动作',
      dataIndex: 'storeAction',
      width: 180,
      render: (text: string) => {
        const actionMap: Record<string, string> = {
          database: '数据库存储',
          redis: 'Redis缓存',
          kafka: 'Kafka队列',
          file: '文件存储'
        }
        return actionMap[text] || text
      }
    },
    {
      key: 'extend',
      title: '存储配置',
      dataIndex: 'extend',
      ellipsis: true,
      render: (text: any) => (
        <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          {JSON.stringify(text)}
        </span>
      )
    },
    {
      key: 'action',
      title: '操作',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small">编辑</Button>
          <Button type="link" size="small" danger>删除</Button>
        </Space>
      )
    }
  ]

  return (
    <AdminPageWrapper 
      title="采集任务" 
      description="管理数据采集任务和调度配置"
    >
      <SmartCrudPage<CollectTask>
        title=""
        endpoint="/iot/collectTask"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        customActionRender={customActionRender}
        api={{
          list: '/iot/collectTask/view',
          create: '/iot/collectTask/add',
          update: '/iot/collectTask/edit',
          delete: '/iot/collectTask/del'
        }}
      />

      {/* 任务配置弹窗 */}
      <Modal
        title={`任务配置 - ${selectedTask?.name || ''}`}
        open={configVisible}
        onCancel={() => setConfigVisible(false)}
        width={900}
        footer={[
          <Button key="cancel" onClick={() => setConfigVisible(false)}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={handleSaveDetail}>
            保存配置
          </Button>
        ]}
      >
        {selectedTask && (
          <div>
            <Form form={detailForm} layout="inline" style={{ marginBottom: 16 }}>
              <Form.Item name="pointGroupId" label="点位组">
                <Select
                  placeholder="请选择点位组"
                  style={{ width: 200 }}
                  options={[
                    { label: '温度传感器组', value: '1' },
                    { label: '压力传感器组', value: '2' },
                    { label: '流量计组', value: '3' }
                  ]}
                />
              </Form.Item>
              <Form.Item name="storeAction" label="存储动作">
                <Select
                  placeholder="请选择存储动作"
                  style={{ width: 150 }}
                  options={[
                    { label: '数据库存储', value: 'database' },
                    { label: 'Redis缓存', value: 'redis' },
                    { label: 'Kafka队列', value: 'kafka' },
                    { label: '文件存储', value: 'file' }
                  ]}
                />
              </Form.Item>
              <Form.Item>
                <Button type="primary" icon={<PlusOutlined />}>
                  添加
                </Button>
              </Form.Item>
            </Form>

            <Table
              columns={detailColumns}
              dataSource={selectedTask.details || []}
              size="small"
              rowKey="id"
              pagination={false}
            />

            <div style={{ marginTop: 16 }}>
              <Form.Item label="存储配置(JSON格式)" style={{ marginBottom: 0 }}>
                <Input.TextArea
                  rows={6}
                  placeholder='{"host": "localhost", "port": 3306, "database": "iot_data"}'
                  defaultValue="{}"
                />
              </Form.Item>
            </div>
          </div>
        )}
      </Modal>
    </AdminPageWrapper>
  )
}

export default CollectTaskListPage
