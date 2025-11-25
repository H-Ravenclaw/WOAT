/**
 * 告警配置管理页面
 * 配置设备告警规则和阈值
 */

import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper, alarmConfigApi } from '@shared'
import { Button, Space, Tag, Switch, Modal, message, Tooltip } from 'antd'
import { showErrorMessage } from '@/shared'
import { 
  ALARM_LEVEL_OPTIONS, 
  ALARM_LEVEL_CONFIG,
  DEVICE_TYPE_OPTIONS,
  METRIC_OPTIONS,
  CONDITION_OPTIONS,
  NOTIFY_CHANNEL_OPTIONS,
  STATUS_BOOLEAN_OPTIONS 
} from '@/shared'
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

// 告警级别配置（添加图标）
const levelConfig = {
  info: { ...ALARM_LEVEL_CONFIG.info, icon: <CheckCircleOutlined /> },
  warning: { ...ALARM_LEVEL_CONFIG.warning, icon: <WarningOutlined /> },
  error: { ...ALARM_LEVEL_CONFIG.error, icon: <CloseCircleOutlined /> },
  critical: { ...ALARM_LEVEL_CONFIG.critical, icon: <WarningOutlined /> }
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
          {record.metric} {CONDITION_OPTIONS.find(o => o.value === record.condition)?.label.split(' ')[1]} {record.threshold}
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
            showErrorMessage(message, error, '操作失败')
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
    options: DEVICE_TYPE_OPTIONS.slice(0, 4)  // 只显示前4个
  },
  {
    name: 'level',
    label: '告警级别',
    type: 'select',
    options: ALARM_LEVEL_OPTIONS
  },
  {
    name: 'enabled',
    label: '状态',
    type: 'select',
    options: STATUS_BOOLEAN_OPTIONS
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
    options: DEVICE_TYPE_OPTIONS
  },
  {
    name: 'metric',
    label: '监测指标',
    type: 'select',
    required: true,
    options: METRIC_OPTIONS,
    tooltip: '选择要监测的数据指标'
  },
  {
    name: 'condition',
    label: '判断条件',
    type: 'select',
    required: true,
    options: CONDITION_OPTIONS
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
    options: ALARM_LEVEL_OPTIONS
  },
  {
    name: 'notifyChannels',
    label: '通知渠道',
    type: 'select',
    mode: 'multiple',
    options: NOTIFY_CHANNEL_OPTIONS,
    placeholder: '请选择通知渠道'
  },
  {
    name: 'enabled',
    label: '是否启用',
    type: 'select',
    required: true,
    options: STATUS_BOOLEAN_OPTIONS,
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
          showErrorMessage(message, error, '批量操作失败')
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
                    {record.metric} {CONDITION_OPTIONS.find(o => o.value === record.condition)?.label.split(' ')[1]} {record.threshold}
                  </p>
                  <p><strong>告警级别：</strong>{levelConfig[record.level]?.text}</p>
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
