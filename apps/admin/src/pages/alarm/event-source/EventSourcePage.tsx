/**
 * 事件源管理页面
 * 表格展示基本信息，详情抽屉展示完整信息和编辑功能
 */

import React, { useState, useEffect, useMemo } from 'react'
import { AdminPageWrapper, eventSourceApi, productApi, AssignUserModal } from '@shared'
import type { EventSource, EventSourceSearchParams } from '@shared'
import { 
  Button, 
  Space, 
  Tag, 
  App, 
  Table, 
  Form,
  Input,
  Select,
  Popconfirm,
  Card,
  Divider
} from 'antd'
import { 
  PlusOutlined, 
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  EyeOutlined,
  MoreOutlined,
  UserOutlined
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { PermissionButton } from '@/components/PermissionButton'
import { EventSourceDetailDrawer } from './EventSourceDetailDrawer'
import { EventSourceFormModal } from './EventSourceFormModal'
import { getCronLabel } from '../utils/cronUtils'
import { STATUS_OPTIONS } from '@/shared/fieldOptions'
import { showErrorMessage } from '@/shared'

const EventSourcePage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<EventSource[]>([])
  const [total, setTotal] = useState(0)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedData, setSelectedData] = useState<EventSource | null>(null)
  const [editingData, setEditingData] = useState<EventSource | null>(null)
  
  // 分配用户弹窗状态
  const [assignUserVisible, setAssignUserVisible] = useState(false)
  const [searchParams, setSearchParams] = useState<EventSourceSearchParams>({
    current: 1,
    size: 10
  })

  // 选项数据
  const [productOptions, setProductOptions] = useState<any[]>([])
  const [deviceGroupOptions, setDeviceGroupOptions] = useState<any[]>([])
  
  // 状态选项
  const statusOptions = STATUS_OPTIONS

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      const response = await eventSourceApi.list(searchParams)
      if (response.code === 200 && response.data) {
        const paginatedData = response.data as any
        setData(paginatedData.records || [])
        setTotal(paginatedData.total || 0)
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

      // 加载设备组
      const groupRes = await eventSourceApi.getDeviceGroups()
      if (groupRes.code === 200 && groupRes.data) {
        setDeviceGroupOptions(Array.isArray(groupRes.data) ? groupRes.data : [])
      }
    } catch (error) {
      console.error('加载选项失败:', error)
    }
  }

  // 初始化时加载选项
  useEffect(() => {
    loadOptions()
  }, [])

  // 当搜索参数变化时加载数据
  useEffect(() => {
    loadData()
  }, [searchParams])
  
  // 递归查找设备分组名称
  const findGroupNames = (groupIds: (string | number)[], options: any[]): string[] => {
    const names: string[] = []
    groupIds.forEach(id => {
      for (const option of options) {
        if (option.value === id) {
          names.push(option.title || option.label)
          break
        }
        if (option.children && option.children.length > 0) {
          const childNames = findGroupNames([id], option.children)
          if (childNames.length > 0) {
            names.push(...childNames)
            break
          }
        }
      }
    })
    return names
  }

  // 使用 useMemo 计算填充了名称的数据
  const enrichedData = useMemo(() => {
    return data.map((record: EventSource) => {
      let needsUpdate = false
      const updates: Partial<EventSource> = {}
      
      // 如果返回的数据没有 productNames，使用 productIds 从选项中查找
      if (!record.productNames && record.productIds && productOptions.length > 0) {
        const productNames = (record.productIds || [])
          .map((id: string | number) => {
            const product = productOptions.find(p => p.value === id)
            return product ? product.label : null
          })
          .filter(Boolean) as string[]
        
        updates.productNames = productNames
        needsUpdate = true
      }
      
      // 如果返回的数据没有 deviceGroupNames，使用 deviceGroupIds 从选项中查找
      if (!record.deviceGroupNames && record.deviceGroupIds && deviceGroupOptions.length > 0) {
        const deviceGroupNames = findGroupNames(record.deviceGroupIds, deviceGroupOptions)
        updates.deviceGroupNames = deviceGroupNames
        needsUpdate = true
      }
      
      return needsUpdate ? { ...record, ...updates } : record
    })
  }, [data, productOptions, deviceGroupOptions])

  // 操作处理
  const handleView = async (record: EventSource) => {
    try {
      // 调用详情API获取完整数据
      const response = await eventSourceApi.detail(record.id!)
      if (response.code === 200 && response.data) {
        const detailData = response.data.data || response.data
        
        // 根据ID从选项列表中获取名称
        const productNames = (detailData.productIds || [])
          .map((id: string | number) => {
            const product = productOptions.find(p => p.value === id)
            return product ? product.label : null
          })
          .filter(Boolean) as string[]
        
        // 递归查找设备分组名称
        const findGroupNames = (groupIds: (string | number)[], options: any[]): string[] => {
          const names: string[] = []
          groupIds.forEach(id => {
            for (const option of options) {
              if (option.value === id) {
                names.push(option.title || option.label)
                break
              }
              if (option.children && option.children.length > 0) {
                const childNames = findGroupNames([id], option.children)
                if (childNames.length > 0) {
                  names.push(...childNames)
                  break
                }
              }
            }
          })
          return names
        }
        
        const deviceGroupNames = findGroupNames(detailData.deviceGroupIds || [], deviceGroupOptions)
        
        // 合并数据
        const mergedData: EventSource = {
          ...detailData,
          typeName: '数据触发',  // 固定值
          productNames,
          deviceGroupNames,
          userName: record.userName
        }
        
        setSelectedData(mergedData)
        setDrawerVisible(true)
      } else {
        showErrorMessage(message, null, '获取详情失败')
      }
    } catch (error) {
      console.error('获取事件源详情失败:', error)
      showErrorMessage(message, error, '获取详情失败')
    }
  }

  const handleEdit = (record: EventSource) => {
    setEditingData(record)
    setModalVisible(true)
  }

  const handleCreate = () => {
    setEditingData(null)
    setModalVisible(true)
  }

  const handleDelete = async (id: string | number) => {
    try {
      const response = await eventSourceApi.delete([id])
      if (response.code === 200) {
        message.success('删除成功')
        
        // 如果删除的是当前查看的记录，关闭详情抽屉
        if (selectedData && selectedData.id === id) {
          setDrawerVisible(false)
          setSelectedData(null)
        }
        
        loadData()
      } else {
        showErrorMessage(message, null, response.message || '删除失败')
      }
    } catch (error) {
      showErrorMessage(message, error, '删除失败')
    }
  }

  const handleToggleStatus = async (record: EventSource) => {
    try {
      const newStatus = record.status === 'enabled' ? 'disabled' : 'enabled'
      const response = record.status === 'enabled'
        ? await eventSourceApi.disable(record.id!)
        : await eventSourceApi.enable(record.id!)
      
      if (response.code === 200) {
        message.success(`${newStatus === 'enabled' ? '启用' : '停用'}成功`)
        
        // 更新详情抽屉中的状态（如果打开着）
        if (selectedData && selectedData.id === record.id) {
          setSelectedData({
            ...selectedData,
            status: newStatus
          })
        }
        
        loadData()
      } else {
        showErrorMessage(message, null, response.message || '操作失败')
      }
    } catch (error) {
      showErrorMessage(message, error, '操作失败')
    }
  }

  const handleSave = async (values: any) => {
    try {
      const params = {
        ...values,
        id: editingData?.id
      }
      
      const response = editingData
        ? await eventSourceApi.update(params)
        : await eventSourceApi.create(params)
      
      if (response.code === 200) {
        message.success(editingData ? '更新成功' : '创建成功')
        setModalVisible(false)
        loadData()
      } else {
        showErrorMessage(message, null, response.message || '操作失败')
      }
    } catch (error) {
      showErrorMessage(message, error, '操作失败')
    }
  }
  
  // 分配用户
  const handleAssignUser = (eventSource: EventSource) => {
    setSelectedData(eventSource)
    setAssignUserVisible(true)
  }
  
  // 分配用户提交
  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    try {
      await eventSourceApi.update({
        id: selectedData!.id,
        name: selectedData!.name,
        type: selectedData!.type,
        productIds: selectedData!.productIds || [],
        deviceGroupIds: selectedData!.deviceGroupIds || [],
        cron: selectedData!.cron,
        createBy: userId
      })
      message.success('分配用户成功')
      setAssignUserVisible(false)
      setDrawerVisible(false)
      loadData()
    } catch (error) {
      console.error('分配用户失败:', error)
      showErrorMessage(message, error, '分配用户失败')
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

  // 表格列定义
  const columns: ColumnsType<EventSource> = [
    {
      title: '事件源名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      fixed: 'left',
      render: (text: string) => (
        <span style={{ fontWeight: 500 }}>{text}</span>
      )
    },
    {
      title: '所属产品',
      dataIndex: 'productNames',
      key: 'productNames',
      width: 200,
      render: (names: string[]) => (
        names && names.length > 0 ? (
          <Space wrap size="small">
            {names.map((name, idx) => (
              <Tag key={idx} color="purple">{name}</Tag>
            ))}
          </Space>
        ) : '-'
      )
    },
    {
      title: '设备分组',
      dataIndex: 'deviceGroupNames',
      key: 'deviceGroupNames',
      width: 200,
      render: (names: string[]) => (
        names && names.length > 0 ? (
          <Space wrap size="small">
            {names.map((name, idx) => (
              <Tag key={idx} color="cyan">{name}</Tag>
            ))}
          </Space>
        ) : (
          <span style={{ color: '#999' }}>全部设备</span>
        )
      )
    },
    {
      title: '采集周期',
      dataIndex: 'cron',
      key: 'cron',
      width: 120,
      render: (text: string) => (
        text ? <Tag color="geekblue">{getCronLabel(text)}</Tag> : '-'
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      align: 'center',
      render: (status: string) => (
        <span className={`status-tag ${status === 'enabled' ? 'enabled' : 'disabled'}`}>
          {status === 'enabled' ? '启用' : '停用'}
        </span>
      )
    },
    {
      title: '所属用户',
      dataIndex: 'userName',
      key: 'userName',
      width: 120,
      render: (text: string) => (
        text ? <Tag color="blue" icon={<UserOutlined />}>{text}</Tag> : (
          <span style={{ color: '#999' }}>未分配</span>
        )
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      align: 'center',
      fixed: 'right',
      render: (_, record: EventSource) => (
        <Space split={<Divider type="vertical" />}>
          <PermissionButton
            permission="alarm-event-source:edit"
            type="link" 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </PermissionButton>
          <Button 
            type="link" 
            size="small" 
            icon={<MoreOutlined />}
            onClick={() => handleView(record)}
          >
            更多
          </Button>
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
      <PermissionButton 
        permission="alarm-event-source:add"
        type="primary" 
        icon={<PlusOutlined />} 
        onClick={handleCreate}
      >
        新增
      </PermissionButton>
    </Space>
  )

  return (
    <AdminPageWrapper
      title="事件源管理"
      description="配置事件源，用于触发场景联动规则"
      headerActions={headerActions}
    >
      {/* 搜索区域 */}
      <Card className="tech-card" style={{ marginBottom: 24 }}>
        <Form layout="inline" onFinish={handleSearch}>
          <Form.Item name="name">
            <Input 
              placeholder="事件源名称" 
              prefix={<SearchOutlined />}
              allowClear
              style={{ width: 200 }}
            />
          </Form.Item>
          <Form.Item name="productId">
            <Select
              placeholder="所属产品"
              style={{ width: 180 }}
              allowClear
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={productOptions}
            />
          </Form.Item>
          {/* <Form.Item name="status">
            <Select
              placeholder="状态"
              style={{ width: 120 }}
              allowClear
              options={statusOptions}
            />
          </Form.Item> */}
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
              搜索
            </Button>
          </Form.Item>
          <Form.Item>
            <Button onClick={handleReset} icon={<ReloadOutlined />}>
              重置
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* 表格区域 */}
      <Card className="tech-card">
        <Table
          columns={columns}
          dataSource={enrichedData}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1500 }}
          pagination={{
            current: searchParams.current,
            pageSize: searchParams.size,
            total,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (current, size) => {
              setSearchParams({ ...searchParams, current, size })
            }
          }}
        />
      </Card>

      {/* 详情抽屉 */}
      <EventSourceDetailDrawer
        open={drawerVisible}
        data={selectedData}
        onClose={() => setDrawerVisible(false)}
        onDelete={handleDelete}
        onToggleStatus={handleToggleStatus}
        onAssignUser={handleAssignUser}
      />

      {/* 新增/编辑弹窗 */}
      <EventSourceFormModal
        open={modalVisible}
        editingData={editingData}
        productOptions={productOptions}
        deviceGroupOptions={deviceGroupOptions}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
      
      {/* 分配用户弹窗 */}
      <AssignUserModal
        visible={assignUserVisible}
        entity={selectedData}
        entityType="事件源"
        entityFields={[
          { label: '事件源名称', value: selectedData?.name }
        ]}
        currentUser={selectedData?.userName}
        onOk={handleAssignUserSubmit}
        onCancel={() => setAssignUserVisible(false)}
      />
    </AdminPageWrapper>
  )
}

export default EventSourcePage
