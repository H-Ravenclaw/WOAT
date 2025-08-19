import { useState } from 'react'
import { 
  Table, 
  Card, 
  Button, 
  Input, 
  Select, 
  Space, 
  Tag, 
  Modal, 
  message,
  Popconfirm 
} from 'antd'
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined,
  ReloadOutlined 
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { deviceService } from '@/services/deviceService'
import { Device } from '@/types'
import { DeviceModal } from '../components/DeviceModal'
import styles from './DeviceListPage.module.scss'

const { Search } = Input
const { Option } = Select

export default function DeviceListPage() {
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [typeFilter, setTypeFilter] = useState<string>('')
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 })
  const [modalVisible, setModalVisible] = useState(false)
  const [editingDevice, setEditingDevice] = useState<Device | null>(null)
  
  const queryClient = useQueryClient()

  // Fetch devices
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['devices', { 
      ...pagination, 
      name: searchText, 
      status: statusFilter, 
      type: typeFilter 
    }],
    queryFn: () => deviceService.getDevices({
      ...pagination,
      name: searchText || undefined,
      status: statusFilter || undefined,
      type: typeFilter || undefined,
    }),
  })

  // Delete device mutation
  const deleteMutation = useMutation({
    mutationFn: deviceService.deleteDevice,
    onSuccess: () => {
      message.success('设备删除成功')
      queryClient.invalidateQueries({ queryKey: ['devices'] })
    },
    onError: (error: any) => {
      message.error(error.message || '删除失败')
    },
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'success'
      case 'offline': return 'default'
      case 'error': return 'error'
      case 'maintenance': return 'warning'
      default: return 'default'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return '在线'
      case 'offline': return '离线'
      case 'error': return '故障'
      case 'maintenance': return '维护中'
      default: return status
    }
  }

  const getTypeText = (type: string) => {
    switch (type) {
      case 'sensor': return '传感器'
      case 'gateway': return '网关'
      case 'actuator': return '执行器'
      case 'camera': return '摄像头'
      default: return type
    }
  }

  const columns = [
    {
      title: '设备名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '设备类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => getTypeText(type),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
      width: 150,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '最后心跳',
      dataIndex: 'lastHeartbeat',
      key: 'lastHeartbeat',
      width: 180,
      render: (date: string) => date ? new Date(date).toLocaleString() : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: Device) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个设备吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              loading={deleteMutation.isPending}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const handleSearch = (value: string) => {
    setSearchText(value)
    setPagination({ ...pagination, page: 1 })
  }

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value)
    setPagination({ ...pagination, page: 1 })
  }

  const handleTypeFilter = (value: string) => {
    setTypeFilter(value)
    setPagination({ ...pagination, page: 1 })
  }

  const handleTableChange = (paginationConfig: any) => {
    setPagination({
      page: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    })
  }

  const handleAdd = () => {
    setEditingDevice(null)
    setModalVisible(true)
  }

  const handleEdit = (device: Device) => {
    setEditingDevice(device)
    setModalVisible(true)
  }

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id)
  }

  const handleModalClose = () => {
    setModalVisible(false)
    setEditingDevice(null)
  }

  const handleModalSuccess = () => {
    setModalVisible(false)
    setEditingDevice(null)
    queryClient.invalidateQueries({ queryKey: ['devices'] })
  }

  return (
    <div className={styles.deviceList}>
      <Card>
        <div className={styles.header}>
          <h1>设备管理</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增设备
          </Button>
        </div>

        <div className={styles.filters}>
          <Space size="middle">
            <Search
              placeholder="搜索设备名称"
              allowClear
              style={{ width: 200 }}
              onSearch={handleSearch}
            />
            <Select
              placeholder="设备状态"
              allowClear
              style={{ width: 120 }}
              onChange={handleStatusFilter}
            >
              <Option value="online">在线</Option>
              <Option value="offline">离线</Option>
              <Option value="error">故障</Option>
              <Option value="maintenance">维护中</Option>
            </Select>
            <Select
              placeholder="设备类型"
              allowClear
              style={{ width: 120 }}
              onChange={handleTypeFilter}
            >
              <Option value="sensor">传感器</Option>
              <Option value="gateway">网关</Option>
              <Option value="actuator">执行器</Option>
              <Option value="camera">摄像头</Option>
            </Select>
            <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
              刷新
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={data?.data?.items || []}
          loading={isLoading}
          rowKey="id"
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: data?.data?.total || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>

      <DeviceModal
        visible={modalVisible}
        device={editingDevice}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
      />
    </div>
  )
}
