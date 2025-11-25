/**
 * 告警记录页面
 * 查看和管理设备告警记录
 */

import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper, alarmRecordApi } from '@shared'
import { showErrorMessage } from '@/shared'
import { 
  Button, 
  Space, 
  Tag, 
  Modal, 
  message, 
  Tooltip,
  Badge,
  Timeline,
  Descriptions,
  Card,
  Row,
  Col,
  Statistic
} from 'antd'
import { 
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  FileSearchOutlined,
  BellOutlined
} from '@ant-design/icons'
import type { BaseEntity, TableColumn, SearchFieldConfig } from '@shared'
import dayjs from 'dayjs'

interface AlarmRecord extends BaseEntity {
  deviceName: string
  deviceId: string
  ruleName: string
  level: 'info' | 'warning' | 'error' | 'critical'
  metric: string
  actualValue: number
  threshold: number
  condition: string
  status: 'pending' | 'confirmed' | 'resolved'
  alarmTime: string
  confirmTime?: string
  confirmUser?: string
  resolveTime?: string
  resolveUser?: string
  description?: string
}

// 告警级别配置
const levelConfig = {
  info: { 
    color: 'blue', 
    text: '提示', 
    icon: <InfoCircleOutlined />,
    bgColor: '#e6f7ff' 
  },
  warning: { 
    color: 'orange', 
    text: '警告', 
    icon: <WarningOutlined />,
    bgColor: '#fff7e6' 
  },
  error: { 
    color: 'red', 
    text: '错误', 
    icon: <CloseCircleOutlined />,
    bgColor: '#fff1f0' 
  },
  critical: { 
    color: 'magenta', 
    text: '严重', 
    icon: <ExclamationCircleOutlined />,
    bgColor: '#fff0f6' 
  }
}

// 状态配置
const statusConfig = {
  pending: { color: 'warning', text: '待处理', badgeStatus: 'processing' as const },
  confirmed: { color: 'blue', text: '已确认', badgeStatus: 'default' as const },
  resolved: { color: 'success', text: '已解决', badgeStatus: 'success' as const }
}

const columns: TableColumn<AlarmRecord>[] = [
  {
    key: 'level',
    title: '级别',
    dataIndex: 'level',
    width: 80,
    fixed: 'left',
    render: (level: keyof typeof levelConfig) => {
      const config = levelConfig[level] || levelConfig['info']
      return (
        <div style={{ 
          backgroundColor: config.bgColor,
          padding: '4px 8px',
          borderRadius: '4px',
          textAlign: 'center'
        }}>
          <Tag color={config.color} icon={config.icon} style={{ margin: 0 }}>
            {config.text}
          </Tag>
        </div>
      )
    }
  },
  {
    key: 'alarmTime',
    title: '告警时间',
    dataIndex: 'alarmTime',
    width: 160,
    render: (time: string) => (
      <Tooltip title={dayjs(time).format('YYYY-MM-DD HH:mm:ss')}>
        <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          {dayjs(time).format('MM-DD HH:mm:ss')}
        </span>
      </Tooltip>
    )
  },
  {
    key: 'deviceName',
    title: '设备名称',
    dataIndex: 'deviceName',
    width: 150,
    render: (text: string, record: AlarmRecord) => (
      <Space direction="vertical" size={0}>
        <span style={{ fontWeight: 500 }}>{text}</span>
        <span style={{ fontSize: '12px', color: '#8c8c8c' }}>{record.deviceId}</span>
      </Space>
    )
  },
  {
    key: 'ruleName',
    title: '告警规则',
    dataIndex: 'ruleName',
    width: 180
  },
  {
    key: 'alarmDetail',
    title: '告警详情',
    width: 220,
    render: (_, record: AlarmRecord) => (
      <Space direction="vertical" size={0}>
        <span>
          {record.metric}: <strong style={{ color: '#ff4d4f' }}>{record.actualValue}</strong>
        </span>
        <span style={{ fontSize: '12px', color: '#8c8c8c' }}>
          阈值: {record.condition} {record.threshold}
        </span>
      </Space>
    )
  },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    width: 100,
    render: (status: keyof typeof statusConfig) => {
      const config = statusConfig[status] || statusConfig['pending']
      return (
        <Badge status={config.badgeStatus} text={config.text} />
      )
    }
  },
  {
    key: 'confirmInfo',
    title: '处理信息',
    width: 150,
    render: (_, record: AlarmRecord) => {
      if (record.status === 'pending') {
        return <span style={{ color: '#8c8c8c' }}>-</span>
      }
      return (
        <Space direction="vertical" size={0}>
          {record.confirmUser && (
            <span style={{ fontSize: '12px' }}>
              确认: {record.confirmUser}
            </span>
          )}
          {record.resolveUser && (
            <span style={{ fontSize: '12px' }}>
              解决: {record.resolveUser}
            </span>
          )}
        </Space>
      )
    }
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'deviceName',
    label: '设备名称',
    type: 'input',
    placeholder: '请输入设备名称'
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
    name: 'status',
    label: '处理状态',
    type: 'select',
    options: [
      { label: '待处理', value: 'pending' },
      { label: '已确认', value: 'confirmed' },
      { label: '已解决', value: 'resolved' }
    ]
  },
  {
    name: 'timeRange',
    label: '时间范围',
    type: 'dateRange',
    format: 'YYYY-MM-DD'
  }
]

const AlarmRecordPage: React.FC = () => {
  const [statisticsVisible, setStatisticsVisible] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  // 刷新数据
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  // 确认告警
  const handleConfirm = async (record: AlarmRecord) => {
    try {
      await alarmRecordApi.confirm(record.id)
      message.success('告警已确认')
    } catch (error) {
      showErrorMessage(message, error, '确认失败')
    }
  }

  // 批量确认功能暂不支持（需要Table组件支持rowSelection）
  // const handleBatchConfirm = async () => { ... }

  // 查看详情
  const handleViewDetail = (record: AlarmRecord) => {
    Modal.info({
      title: '告警详情',
      width: 600,
      content: (
        <div>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="设备名称">{record.deviceName}</Descriptions.Item>
            <Descriptions.Item label="设备ID">{record.deviceId}</Descriptions.Item>
            <Descriptions.Item label="告警规则">{record.ruleName}</Descriptions.Item>
            <Descriptions.Item label="告警级别">
              <Tag color={levelConfig[record.level].color}>
                {levelConfig[record.level].text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="监测指标">{record.metric}</Descriptions.Item>
            <Descriptions.Item label="实际值">
              <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
                {record.actualValue}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="告警阈值">
              {record.condition} {record.threshold}
            </Descriptions.Item>
            <Descriptions.Item label="告警时间">
              {dayjs(record.alarmTime).format('YYYY-MM-DD HH:mm:ss')}
            </Descriptions.Item>
            <Descriptions.Item label="处理状态" span={2}>
              <Badge status={statusConfig[record.status].badgeStatus} 
                     text={statusConfig[record.status].text} />
            </Descriptions.Item>
            {record.description && (
              <Descriptions.Item label="描述信息" span={2}>
                {record.description}
              </Descriptions.Item>
            )}
          </Descriptions>
          
          {(record.confirmTime || record.resolveTime) && (
            <>
              <h4 style={{ marginTop: 16 }}>处理记录</h4>
              <Timeline>
                <Timeline.Item color="red">
                  告警触发 - {dayjs(record.alarmTime).format('YYYY-MM-DD HH:mm:ss')}
                </Timeline.Item>
                {record.confirmTime && (
                  <Timeline.Item color="blue">
                    {record.confirmUser} 确认告警 - {dayjs(record.confirmTime).format('YYYY-MM-DD HH:mm:ss')}
                  </Timeline.Item>
                )}
                {record.resolveTime && (
                  <Timeline.Item color="green">
                    {record.resolveUser} 解决告警 - {dayjs(record.resolveTime).format('YYYY-MM-DD HH:mm:ss')}
                  </Timeline.Item>
                )}
              </Timeline>
            </>
          )}
        </div>
      )
    })
  }

  // 统计信息弹窗
  const handleShowStatistics = () => {
    setStatisticsVisible(true)
    // 模拟获取统计数据
  }

  // 自定义操作列
  const customActionRender = (record: AlarmRecord) => (
    <Space size="small">
      <Tooltip title="查看详情">
        <Button
          type="link"
          size="small"
          icon={<FileSearchOutlined />}
          onClick={() => handleViewDetail(record)}
        />
      </Tooltip>
      {record.status === 'pending' && (
        <Tooltip title="确认告警">
          <Button
            type="link"
            size="small"
            icon={<CheckCircleOutlined />}
            onClick={() => handleConfirm(record)}
          />
        </Tooltip>
      )}
    </Space>
  )

  const headerActions = (
    <Space>
      <Button
        icon={<ReloadOutlined />}
        onClick={handleRefresh}
      >
        刷新
      </Button>
      <Button
        icon={<FileSearchOutlined />}
        onClick={handleShowStatistics}
      >
        统计分析
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="告警记录" 
      description="实时监控和处理设备告警信息"
      headerActions={headerActions}
    >
      <SmartCrudPage<AlarmRecord>
        title=""
        endpoint="/iot/warnRecord"
        columns={columns}
        searchFields={searchFields}
        formFields={[]} // 告警记录不需要新增/编辑
        customActionRender={customActionRender}
        toolbar={false}
        permissions={{
          create: false, // 隐藏新增按钮
          update: false, // 隐藏编辑功能
          delete: false  // 隐藏删除功能
        }}
        crudOptions={{
          api: {
            list: '/iot/warnRecord/view'
          }
        }}
      />

      {/* 统计信息弹窗 */}
      <Modal
        title="告警统计分析"
        open={statisticsVisible}
        onCancel={() => setStatisticsVisible(false)}
        footer={null}
        width={800}
      >
        <Row gutter={16}>
          <Col span={6}>
            <Card>
              <Statistic
                title="今日告警"
                value={23}
                prefix={<BellOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="待处理"
                value={8}
                prefix={<ExclamationCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已确认"
                value={10}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已解决"
                value={5}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
        </Row>
        
        <Card title="告警级别分布" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={6}>
              <div style={{ textAlign: 'center' }}>
                <Tag color="blue" style={{ fontSize: 16, padding: '8px 16px' }}>
                  提示: 3
                </Tag>
              </div>
            </Col>
            <Col span={6}>
              <div style={{ textAlign: 'center' }}>
                <Tag color="orange" style={{ fontSize: 16, padding: '8px 16px' }}>
                  警告: 12
                </Tag>
              </div>
            </Col>
            <Col span={6}>
              <div style={{ textAlign: 'center' }}>
                <Tag color="red" style={{ fontSize: 16, padding: '8px 16px' }}>
                  错误: 6
                </Tag>
              </div>
            </Col>
            <Col span={6}>
              <div style={{ textAlign: 'center' }}>
                <Tag color="magenta" style={{ fontSize: 16, padding: '8px 16px' }}>
                  严重: 2
                </Tag>
              </div>
            </Col>
          </Row>
        </Card>
      </Modal>
    </AdminPageWrapper>
  )
}

export default AlarmRecordPage
