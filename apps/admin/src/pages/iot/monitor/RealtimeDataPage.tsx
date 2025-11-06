/**
 * IoT实时数据监控页面
 * 展示API体系和WebSocket的完整功能
 */

import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Select, Button, Table, Typography, Tag } from 'antd'
import { 
  ReloadOutlined, 
  WifiOutlined,
  DisconnectOutlined,
  AlertOutlined 
} from '@ant-design/icons'
import { iotApi, useIotWebSocket } from '@shared'
import type { Device, RealtimeData } from '@shared'

const { Title, Text } = Typography
const { Option } = Select

const RealtimeDataPage: React.FC = () => {
  // ===================================
  // 状态管理
  // ===================================

  const [devices, setDevices] = useState<Device[]>([])
  const [selectedDevice, setSelectedDevice] = useState<string>('')
  const [loading, setLoading] = useState(false)

  // 使用WebSocket获取实时数据
  const { lastMessage: realtimeData, isConnected: connected } = useIotWebSocket(selectedDevice || '')
  const error = null // TODO: 添加错误处理

  // ===================================
  // 加载设备列表
  // ===================================

  const loadDevices = async () => {
    try {
      setLoading(true)
      const response = await iotApi.getRealtimeDevices({
        current: 1,
        pageSize: 100
      })
      
      if (response.success && response.data) {
        // response.data 是 PaginatedData，提取 records
        const devices = response.data?.records || (Array.isArray(response.data) ? response.data : [])
        setDevices(devices)
      }
    } catch (error) {
      console.error('加载设备失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDevices()
  }, [])

  // ===================================
  // 实时数据表格配置
  // ===================================

  const attributeColumns = [
    {
      title: '属性名称',
      dataIndex: 'field',
      key: 'field'
    },
    {
      title: '当前值',
      dataIndex: 'value',
      key: 'value',
      render: (value: any, record: any) => (
        <Text strong>{value} {record.unit}</Text>
      )
    },
    {
      title: '更新时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180
    }
  ]

  const alarmColumns = [
    {
      title: '告警等级',
      dataIndex: 'level',
      key: 'level',
      width: 100,
      render: (level: string) => (
        <Tag color={level === 'high' ? 'red' : level === 'medium' ? 'orange' : 'blue'}>
          {level}
        </Tag>
      )
    },
    {
      title: '告警内容',
      dataIndex: 'content',
      key: 'content'
    },
    {
      title: '告警时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180
    }
  ]

  // ===================================
  // 渲染组件
  // ===================================

  return (
    <div>
      <Title level={2}>IoT实时数据监控</Title>
      
      {/* 设备选择 */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <span>选择设备:</span>
          <Select
            style={{ width: 300 }}
            placeholder="请选择要监控的设备"
            value={selectedDevice}
            onChange={setSelectedDevice}
            loading={loading}
          >
            {devices.map(device => (
              <Option key={device.id} value={device.id}>
                <span style={{ 
                  color: device.status === 'online' ? '#52c41a' : '#ff4d4f' 
                }}>
                  ● {device.name} ({device.deviceKey})
                </span>
              </Option>
            ))}
          </Select>
          
          <Button 
            icon={<ReloadOutlined />} 
            onClick={loadDevices}
            loading={loading}
          >
            刷新设备
          </Button>
          
          {/* 连接状态 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {connected ? (
              <><WifiOutlined style={{ color: '#52c41a' }} /> <Text type="success">已连接</Text></>
            ) : (
              <><DisconnectOutlined style={{ color: '#ff4d4f' }} /> <Text type="danger">未连接</Text></>
            )}
          </div>
        </div>
      </Card>

      {/* 实时数据展示 */}
      {selectedDevice && realtimeData && (
        <Row gutter={[16, 16]}>
          {/* 设备属性数据 */}
          <Col xs={24} lg={12}>
            <Card title="设备属性" size="small">
              <Table
                columns={attributeColumns}
                dataSource={realtimeData.attrs || []}
                rowKey="field"
                size="small"
                pagination={false}
                scroll={{ y: 300 }}
              />
            </Card>
          </Col>

          {/* 信号数据 */}
          <Col xs={24} lg={12}>
            <Card title="信号数据" size="small">
              <Table
                columns={[
                  { title: '地址', dataIndex: 'address', key: 'address' },
                  { title: '值', dataIndex: 'value', key: 'value' },
                  { title: '时间', dataIndex: 'timestamp', key: 'timestamp' }
                ]}
                dataSource={realtimeData.signals || []}
                rowKey="address"
                size="small"
                pagination={false}
                scroll={{ y: 300 }}
              />
            </Card>
          </Col>

          {/* 告警信息 */}
          <Col xs={24}>
            <Card 
              title={
                <span>
                  <AlertOutlined style={{ color: '#ff4d4f' }} />
                  告警信息
                </span>
              }
              size="small"
            >
              <Table
                columns={alarmColumns}
                dataSource={realtimeData.warns || []}
                rowKey={(record: any) => `${record.content}-${record.timestamp}`}
                size="small"
                pagination={{ pageSize: 5 }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* 空状态 */}
      {!selectedDevice && (
        <Card>
          <div style={{ 
            textAlign: 'center', 
            padding: '40px 0', 
            color: '#999' 
          }}>
            请先选择要监控的设备
          </div>
        </Card>
      )}

      {/* TODO: WebSocket错误处理 */}
      {/* {error && (
        <Card>
          <div style={{ 
            textAlign: 'center', 
            padding: '20px', 
            color: '#ff4d4f' 
          }}>
            WebSocket连接错误: {error?.message || '连接失败'}
          </div>
        </Card>
      )} */}
    </div>
  )
}

export default RealtimeDataPage
