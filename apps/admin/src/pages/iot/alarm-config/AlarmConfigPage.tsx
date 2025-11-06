/**
 * 告警配置管理页面
 * 配置设备告警规则和阈值
 */

import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper, alarmConfigApi } from '@shared'
import { Button, Space, Tag, Switch, Modal, message, Tooltip } from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SettingOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'

interface AlarmConfig extends BaseEntity {
  name: string
  deviceType: string
  metric: string
  condition: 'gt' | 'lt' | 'eq' | 'gte' | 'lte'
  threshold: number
  level: 'info' | 'warning' | 'error' | 'critical'
  enabled: boolean
  notifyChannels: string[]
  description?: string
}

// 告警级别配置
const levelConfig = {
  info: { color: 'blue', text: '提示', icon: <CheckCircleOutlined /> },
  warning: { color: 'orange', text: '警告', icon: <WarningOutlined /> },
  error: { color: 'red', text: '错误', icon: <CloseCircleOutlined /> },
  critical: { color: 'magenta', text: '严重', icon: <WarningOutlined /> }
}

// 条件映射
const conditionMap = {
  gt: '>',
  lt: '<',
  eq: '=',
  gte: '≥',
  lte: '≤'
}

const columns: TableColumn<AlarmConfig>[] = [
  {
    key: 'name',
    title: '规则名称',
    dataIndex: 'name',
    width: 200,
    render: (text: string) => (
      <span style={{ fontWeight: 500 }}>{text}</span>
    )
  },
  {
    key: 'deviceType',
    title: '设备类型',
    dataIndex: 'deviceType',
    width: 120,
    render: (text: string) => (
      <Tag color="blue">{text}</Tag>
    )
  },
  {
    key: 'rule',
    title: '告警规则',
    width: 200,
    render: (_, record: AlarmConfig) => (
      <Space>
        <span style={{ fontFamily: 'monospace' }}>
          {record.metric} {conditionMap[record.condition]} {record.threshold}
        </span>
      </Space>
    )
  },
  {
    key: 'level',
    title: '告警级别',
    dataIndex: 'level',
    width: 100,
    render: (level: keyof typeof levelConfig) => {
      const config = levelConfig[level] || levelConfig['info']
      return (
        <Tag color={config.color} icon={config.icon}>
          {config.text}
        </Tag>
      )
    }
  },
  {
    key: 'notifyChannels',
    title: '通知渠道',
    dataIndex: 'notifyChannels',
    width: 180,
    render: (channels: string[]) => (
      <Space size={4} wrap>
        {channels?.map(channel => (
          <Tag key={channel} color="geekblue">
            {channel}
          </Tag>
        )) || '-'}
      </Space>
    )
  },
  {
    key: 'enabled',
    title: '状态',
    dataIndex: 'enabled',
    width: 100,
    align: 'center',
    render: (enabled: boolean, record: AlarmConfig) => (
      <Switch
        checked={enabled}
        checkedChildren="启用"
        unCheckedChildren="禁用"
        onChange={async (checked) => {
          try {
            if (checked) {
              await alarmConfigApi.enable(record.id)
              message.success('规则已启用')
            } else {
              await alarmConfigApi.disable(record.id)
              message.success('规则已禁用')
            }
          } catch (error) {
            message.error('操作失败')
          }
        }}
      />
    )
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
    label: '规则名称',
    type: 'input',
    placeholder: '请输入规则名称'
  },
  {
    name: 'deviceType',
    label: '设备类型',
    type: 'select',
    options: [
      { label: '温度传感器', value: 'temperature' },
      { label: '湿度传感器', value: 'humidity' },
      { label: '压力传感器', value: 'pressure' },
      { label: '流量计', value: 'flow' }
    ]
  },
  {
    name: 'level',
    label: '告警级别',
    type: 'select',
    options: [
      { label: '提示', value: 'info' },
      { label: '警告', value: 'warning' },
      { label: '错误', value: 'error' },
      { label: '严重', value: 'critical' }
    ]
  },
  {
    name: 'enabled',
    label: '状态',
    type: 'select',
    options: [
      { label: '启用', value: true },
      { label: '禁用', value: false }
    ]
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '规则名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入规则名称' }]
  },
  {
    name: 'deviceType',
    label: '设备类型',
    type: 'select',
    required: true,
    options: [
      { label: '温度传感器', value: 'temperature' },
      { label: '湿度传感器', value: 'humidity' },
      { label: '压力传感器', value: 'pressure' },
      { label: '流量计', value: 'flow' },
      { label: '电表', value: 'electricity' },
      { label: '水表', value: 'water' }
    ]
  },
  {
    name: 'metric',
    label: '监测指标',
    type: 'select',
    required: true,
    options: [
      { label: '温度值', value: 'temperature' },
      { label: '湿度值', value: 'humidity' },
      { label: '压力值', value: 'pressure' },
      { label: '流量值', value: 'flow' },
      { label: '电压', value: 'voltage' },
      { label: '电流', value: 'current' }
    ],
    tooltip: '选择要监测的数据指标'
  },
  {
    name: 'condition',
    label: '判断条件',
    type: 'select',
    required: true,
    options: [
      { label: '大于 >', value: 'gt' },
      { label: '小于 <', value: 'lt' },
      { label: '等于 =', value: 'eq' },
      { label: '大于等于 ≥', value: 'gte' },
      { label: '小于等于 ≤', value: 'lte' }
    ]
  },
  {
    name: 'threshold',
    label: '阈值',
    type: 'input',
    required: true,
    rules: [
      { required: true, message: '请输入阈值' },
      { pattern: /^-?\d+(\.\d+)?$/, message: '请输入有效的数值' }
    ],
    tooltip: '触发告警的阈值'
  },
  {
    name: 'level',
    label: '告警级别',
    type: 'select',
    required: true,
    options: [
      { label: '提示', value: 'info' },
      { label: '警告', value: 'warning' },
      { label: '错误', value: 'error' },
      { label: '严重', value: 'critical' }
    ]
  },
  {
    name: 'notifyChannels',
    label: '通知渠道',
    type: 'select',
    mode: 'multiple',
    options: [
      { label: '邮件', value: 'email' },
      { label: '短信', value: 'sms' },
      { label: '企业微信', value: 'wechat' },
      { label: '钉钉', value: 'dingtalk' },
      { label: '站内信', value: 'message' }
    ],
    placeholder: '请选择通知渠道'
  },
  {
    name: 'enabled',
    label: '是否启用',
    type: 'select',
    required: true,
    options: [
      { label: '启用', value: true },
      { label: '禁用', value: false }
    ],
    initialValue: true
  },
  {
    name: 'description',
    label: '描述',
    type: 'textarea',
    rows: 3,
    placeholder: '请输入规则描述'
  }
]

const AlarmConfigPage: React.FC = () => {
  const [selectedConfigs, setSelectedConfigs] = useState<AlarmConfig[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  // 刷新数据
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  // 批量启用/禁用
  const handleBatchEnable = async (enable: boolean) => {
    if (selectedConfigs.length === 0) {
      message.warning('请先选择要操作的规则')
      return
    }

    Modal.confirm({
      title: enable ? '批量启用' : '批量禁用',
      content: `确定要${enable ? '启用' : '禁用'}选中的 ${selectedConfigs.length} 条规则吗？`,
      onOk: async () => {
        try {
          // 模拟批量操作
          for (const config of selectedConfigs) {
            if (enable) {
              await alarmConfigApi.enable(config.id)
            } else {
              await alarmConfigApi.disable(config.id)
            }
          }
          message.success(`批量${enable ? '启用' : '禁用'}成功`)
          setSelectedConfigs([])
        } catch (error) {
          message.error('批量操作失败')
        }
      }
    })
  }

  // 自定义操作列
  const customActionRender = (record: AlarmConfig) => (
    <Space size="small">
      <Tooltip title="配置详情">
        <Button
          type="link"
          size="small"
          icon={<SettingOutlined />}
          onClick={() => {
            Modal.info({
              title: '告警规则详情',
              width: 500,
              content: (
                <div>
                  <p><strong>规则名称：</strong>{record.name}</p>
                  <p><strong>设备类型：</strong>{record.deviceType}</p>
                  <p><strong>告警条件：</strong>
                    {record.metric} {conditionMap[record.condition]} {record.threshold}
                  </p>
                  <p><strong>告警级别：</strong>{levelConfig[record.level].text}</p>
                  <p><strong>通知渠道：</strong>{record.notifyChannels?.join(', ') || '无'}</p>
                  <p><strong>状态：</strong>{record.enabled ? '启用' : '禁用'}</p>
                  {record.description && <p><strong>描述：</strong>{record.description}</p>}
                </div>
              )
            })
          }}
        />
      </Tooltip>
    </Space>
  )

  const headerActions = (
    <Space>
      <Button
        type="primary"
        icon={<PlusOutlined />}
      >
        新增规则
      </Button>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
      >
        刷新
      </Button>
      <Button
        onClick={() => handleBatchEnable(true)}
      >
        批量启用
      </Button>
      <Button
        onClick={() => handleBatchEnable(false)}
      >
        批量禁用
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="告警配置" 
      description="配置设备告警规则、阈值与通知策略"
      headerActions={headerActions}
    >
      <SmartCrudPage<AlarmConfig>
        title=""
        endpoint="/iot/warnConfig"
        columns={columns}
        searchFields={searchFields}
        formFields={formFields}
        customActionRender={customActionRender}
        toolbar={false}
        rowSelection={{
          onChange: (_: React.Key[], selectedRows: AlarmConfig[]) => {
            setSelectedConfigs(selectedRows)
          }
        }}
        api={{
          list: '/iot/warnConfig/view',
          create: '/iot/warnConfig/add',
          update: '/iot/warnConfig/edit',
          delete: '/iot/warnConfig/del'
        }}
      />
    </AdminPageWrapper>
  )
}

export default AlarmConfigPage
