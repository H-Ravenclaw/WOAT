/**
 * 采集数据页面
 * 展示设备采集的实时数据和历史数据
 */

import React, { useState, useEffect } from 'react'
import { AdminPageWrapper } from '@shared'
import { 
  Card,
  Table,
  Tag,
  Space,
  DatePicker,
  Select,
  Input,
  Button,
  Row,
  Col,
  Statistic,
  Progress,
  Tooltip,
  Badge
} from 'antd'
import { 
  ReloadOutlined,
  DatabaseOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FieldTimeOutlined,
  LineChartOutlined,
  ExportOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker
const { Search } = Input

interface CollectData {
  id: string
  deviceName: string
  deviceSn: string
  productName: string
  fieldName: string
  address: string
  value: number | string
  unit?: string
  collectTime: string
  status: boolean
  reason?: string
  taskName?: string
}

const CollectDataPage: React.FC = () => {
  const [dataSource, setDataSource] = useState<CollectData[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<boolean | ''>('')
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null)
  const [statistics, setStatistics] = useState({
    total: 0,
    success: 0,
    failed: 0,
    successRate: 0
  })

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      // 模拟数据
      const mockData: CollectData[] = [
        {
          id: '1',
          deviceName: '温度传感器01',
          deviceSn: 'TEMP001',
          productName: '温度监测产品',
          fieldName: '温度值',
          address: '0x0001',
          value: 25.6,
          unit: '℃',
          collectTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          status: true,
          taskName: '车间温度采集'
        },
        {
          id: '2',
          deviceName: '压力传感器01',
          deviceSn: 'PRESS001',
          productName: '压力监测产品',
          fieldName: '压力值',
          address: '0x0002',
          value: 1.2,
          unit: 'MPa',
          collectTime: dayjs().subtract(5, 'minute').format('YYYY-MM-DD HH:mm:ss'),
          status: true,
          taskName: '管道压力监测'
        },
        {
          id: '3',
          deviceName: '流量计01',
          deviceSn: 'FLOW001',
          productName: '流量监测产品',
          fieldName: '瞬时流量',
          address: '0x0003',
          value: 156.8,
          unit: 'm³/h',
          collectTime: dayjs().subtract(10, 'minute').format('YYYY-MM-DD HH:mm:ss'),
          status: false,
          reason: '设备离线',
          taskName: '水流量监测'
        },
        {
          id: '4',
          deviceName: '湿度传感器01',
          deviceSn: 'HUMI001',
          productName: '环境监测产品',
          fieldName: '湿度值',
          address: '0x0004',
          value: 65.2,
          unit: '%RH',
          collectTime: dayjs().subtract(15, 'minute').format('YYYY-MM-DD HH:mm:ss'),
          status: true,
          taskName: '车间环境监测'
        },
        {
          id: '5',
          deviceName: '电表01',
          deviceSn: 'ELEC001',
          productName: '电能监测产品',
          fieldName: '电流',
          address: '0x0005',
          value: 23.5,
          unit: 'A',
          collectTime: dayjs().subtract(20, 'minute').format('YYYY-MM-DD HH:mm:ss'),
          status: true,
          taskName: '电能数据采集'
        }
      ]
      
      setDataSource(mockData)
      
      // 计算统计数据
      const successCount = mockData.filter(d => d.status).length
      setStatistics({
        total: mockData.length,
        success: successCount,
        failed: mockData.length - successCount,
        successRate: (successCount / mockData.length) * 100
      })
    } catch (error) {
      console.error('加载数据失败', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 处理搜索
  const handleSearch = (value: string) => {
    console.log('搜索设备:', value)
    loadData()
  }

  // 处理刷新
  const handleRefresh = () => {
    loadData()
  }

  // 导出数据
  const handleExport = () => {
    console.log('导出数据')
  }

  // 表格列配置
  const columns: ColumnsType<CollectData> = [
    {
      title: '设备名称',
      dataIndex: 'deviceName',
      key: 'deviceName',
      width: 150,
      fixed: 'left',
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <span style={{ fontWeight: 500 }}>{text}</span>
          <span style={{ fontSize: '12px', color: '#8c8c8c' }}>{record.deviceSn}</span>
        </Space>
      )
    },
    {
      title: '所属产品',
      dataIndex: 'productName',
      key: 'productName',
      width: 150,
      render: (text) => (
        <Tag color="blue">{text}</Tag>
      )
    },
    {
      title: '采集任务',
      dataIndex: 'taskName',
      key: 'taskName',
      width: 150,
      ellipsis: true
    },
    {
      title: '点位信息',
      key: 'pointInfo',
      width: 180,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <span>{record.fieldName}</span>
          <span style={{ fontSize: '12px', color: '#8c8c8c', fontFamily: 'monospace' }}>
            {record.address}
          </span>
        </Space>
      )
    },
    {
      title: '采集值',
      key: 'value',
      width: 150,
      render: (_, record) => (
        <Space>
          <span style={{ 
            fontSize: '16px', 
            fontWeight: 'bold',
            color: record.status ? '#52c41a' : '#ff4d4f'
          }}>
            {record.value}
          </span>
          {record.unit && <span style={{ color: '#8c8c8c' }}>{record.unit}</span>}
        </Space>
      )
    },
    {
      title: '采集时间',
      dataIndex: 'collectTime',
      key: 'collectTime',
      width: 180,
      render: (text) => (
        <Space>
          <FieldTimeOutlined />
          <span>{text}</span>
        </Space>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      fixed: 'right',
      render: (status, record) => (
        status ? (
          <Tag icon={<CheckCircleOutlined />} color="success">
            成功
          </Tag>
        ) : (
          <Tooltip title={record.reason}>
            <Tag icon={<CloseCircleOutlined />} color="error">
              失败
            </Tag>
          </Tooltip>
        )
      )
    },
    {
      title: '失败原因',
      dataIndex: 'reason',
      key: 'reason',
      width: 200,
      ellipsis: true,
      render: (text) => (
        text ? <span style={{ color: '#ff4d4f' }}>{text}</span> : '-'
      )
    }
  ]

  return (
    <AdminPageWrapper 
      title="采集数据" 
      description="查看设备数据采集记录和统计信息"
    >
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总采集次数"
              value={statistics.total}
              prefix={<DatabaseOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="采集成功"
              value={statistics.success}
              valueStyle={{ color: '#3f8600' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="采集失败"
              value={statistics.failed}
              valueStyle={{ color: '#cf1322' }}
              prefix={<CloseCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div>
              <div style={{ marginBottom: 8, color: '#8c8c8c' }}>成功率</div>
              <Progress
                percent={statistics.successRate}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
                format={(percent) => `${percent?.toFixed(1)}%`}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* 搜索区域 */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={6}>
            <Search
              placeholder="搜索设备名称或编号"
              onSearch={handleSearch}
              allowClear
            />
          </Col>
          <Col span={6}>
            <Select
              placeholder="选择产品"
              style={{ width: '100%' }}
              allowClear
              value={selectedProduct}
              onChange={setSelectedProduct}
              options={[
                { label: '温度监测产品', value: '1' },
                { label: '压力监测产品', value: '2' },
                { label: '流量监测产品', value: '3' },
                { label: '环境监测产品', value: '4' },
                { label: '电能监测产品', value: '5' }
              ]}
            />
          </Col>
          <Col span={6}>
            <Select
              placeholder="采集状态"
              style={{ width: '100%' }}
              allowClear
              value={selectedStatus}
              onChange={setSelectedStatus}
              options={[
                { label: '成功', value: true },
                { label: '失败', value: false }
              ]}
            />
          </Col>
          <Col span={6}>
            <RangePicker
              style={{ width: '100%' }}
              showTime
              format="YYYY-MM-DD HH:mm"
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
            />
          </Col>
        </Row>
        <Row style={{ marginTop: 16 }}>
          <Col span={24}>
            <Space>
              <Button type="primary" onClick={handleRefresh}>
                查询
              </Button>
              <Button onClick={() => {
                setSelectedProduct('')
                setSelectedStatus('')
                setDateRange(null)
              }}>
                重置
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
                刷新
              </Button>
              <Button icon={<ExportOutlined />} onClick={handleExport}>
                导出
              </Button>
              <Button icon={<LineChartOutlined />}>
                数据分析
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 数据表格 */}
      <Card>
        <Table
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1500 }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            defaultPageSize: 10,
            pageSizeOptions: ['10', '20', '50', '100']
          }}
        />
      </Card>

      {/* 实时数据指示器 */}
      <div style={{ 
        position: 'fixed', 
        bottom: 20, 
        right: 20,
        background: '#fff',
        padding: '8px 16px',
        borderRadius: 4,
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <Space>
          <Badge status="processing" />
          <span>数据实时更新中</span>
        </Space>
      </div>
    </AdminPageWrapper>
  )
}

export default CollectDataPage
