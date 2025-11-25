/**
 * 告警记录页面
 */

import React, { useState, useEffect } from 'react'
import { AdminPageWrapper, alarmRecordApi, productApi } from '@shared'
import type { AlarmRecord, AlarmRecordSearchParams } from '@shared'
import { 
  Button, 
  Space, 
  Tag, 
  App, 
  Table, 
  Form,
  Input,
  Select,
  Radio,
  Popconfirm,
  Card
} from 'antd'
import { showErrorMessage } from '@/shared'
import { 
  ReloadOutlined,
  DeleteOutlined,
  SearchOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'

const AlarmRecordPage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<AlarmRecord[]>([])
  const [total, setTotal] = useState(0)
  const [searchParams, setSearchParams] = useState<AlarmRecordSearchParams>({
    current: 1,
    size: 10
  })

  // 选项数据
  const [productOptions, setProductOptions] = useState<any[]>([])
  const [gradeOptions, setGradeOptions] = useState<any[]>([])

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      const response = await alarmRecordApi.list(searchParams)
      if (response.code === 200) {
        setData(response.data?.records || [])
        setTotal(response.data?.total || 0)
      }
    } catch (error) {
      // 错误已在拦截器中统一处理并显示，这里不再重复显示
    } finally {
      setLoading(false)
    }
  }

  // 加载选项
  const loadOptions = async () => {
    try {
      // 加载产品列表
      const productRes = await productApi.list({ current: 1, size: 1000 })
      if (productRes.code === 200) {
        setProductOptions(
          (productRes.data?.records || []).map((p: any) => ({
            label: p.name,
            value: p.id
          }))
        )
      }

      // 加载告警等级
      const gradeRes = await alarmRecordApi.getGrades()
      if (gradeRes.code === 200 && gradeRes.data) {
        setGradeOptions(Array.isArray(gradeRes.data) ? gradeRes.data : gradeRes.data.data || [])
      }
    } catch (error) {
      console.error('加载选项失败:', error)
    }
  }

  useEffect(() => {
    loadData()
    loadOptions()
  }, [searchParams])

  // 删除操作
  const handleDelete = async (id: string | number) => {
    try {
      const response = await alarmRecordApi.delete([id])
      if (response.code === 200) {
        message.success('删除成功')
        loadData()
      } else {
        showErrorMessage(message, null, response.message || '删除失败')
      }
    } catch (error) {
      showErrorMessage(message, error, '删除失败')
    }
  }

  const handleSearch = (values: any) => {
    setSearchParams({
      ...searchParams,
      current: 1,
      ...values
    })
  }

  const handleReset = () => {
    setSearchParams({
      current: 1,
      size: searchParams.size
    })
  }

  // 告警等级颜色映射
  const getGradeColor = (grade?: string) => {
    switch (grade) {
      case 'danger':
      case 'serious':
        return 'red'
      case 'warning':
        return 'orange'
      case 'info':
        return 'blue'
      default:
        return 'default'
    }
  }

  // 表格列定义
  const columns: ColumnsType<AlarmRecord> = [
    {
      title: '告警设备',
      dataIndex: 'deviceName',
      key: 'deviceName',
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text || '-'}</span>
      )
    },
    {
      title: '所属告警',
      dataIndex: 'warnConfigName',
      key: 'warnConfigName',
    },
    {
      title: '告警等级',
      dataIndex: 'gradeName',
      key: 'gradeName',
      align: 'center',
      render: (text: string, record: AlarmRecord) => (
        <Tag color={getGradeColor(record.grade)}>{text || '-'}</Tag>
      )
    },
    {
      title: '告警内容',
      dataIndex: 'content',
      key: 'content',
      ellipsis: { showTitle: true }
    },
    {
      title: '告警时间',
      dataIndex: 'warnTime',
      key: 'warnTime',
      align: 'center',
    },
    {
      title: '操作',
      key: 'action',
      align: 'center',
      fixed: 'right',
      render: (_, record: AlarmRecord) => (
        <Space size="small">
          <Popconfirm
            title="确定要删除这条告警记录吗？"
            onConfirm={() => handleDelete(record.id!)}
            okText="确定"
            cancelText="取消"
          >
            <Button 
              type="link" 
              size="small" 
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  // 头部操作按钮
  const headerActions = (
    <Space>
      <Button icon={<ReloadOutlined />} onClick={loadData}>
        刷新
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper
      title="告警记录"
      description="查看和管理系统告警记录"
      headerActions={headerActions}
    >
      {/* 搜索区域 */}
      <Card className="tech-card" style={{ marginBottom: 16 }}>
        <Form
          layout="inline"
          onFinish={handleSearch}
          style={{ marginBottom: -16 }}
        >
          <Form.Item name="warnConfigName" label="告警名称">
            <Input 
              placeholder="请输入告警名称" 
              allowClear 
              style={{ width: 200 }}
            />
          </Form.Item>
          
          <Form.Item name="deviceName" label="设备名称">
            <Input 
              placeholder="请输入设备名称" 
              allowClear 
              style={{ width: 200 }}
            />
          </Form.Item>
          
          <Form.Item name="productId" label="所属产品">
            <Select
              placeholder="请选择产品"
              options={productOptions}
              allowClear
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              style={{ width: 200 }}
            />
          </Form.Item>
          
          <Form.Item name="grade" label="告警等级">
            <Radio.Group
              options={gradeOptions}
              optionType="button"
              buttonStyle="solid"
            />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit" 
                icon={<SearchOutlined />}
              >
                搜索
              </Button>
              <Button onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* 表格区域 */}
      <Card className="tech-card">
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{
            current: searchParams.current,
            pageSize: searchParams.size,
            total: total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (page, pageSize) => {
              setSearchParams({
                ...searchParams,
                current: page,
                size: pageSize
              })
            }
          }}
        />
      </Card>
    </AdminPageWrapper>
  )
}

export default AlarmRecordPage

