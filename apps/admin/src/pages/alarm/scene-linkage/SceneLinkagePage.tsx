/**
 * 场景联动管理页面
 * 表格展示基本信息，详情抽屉展示完整信息、编辑和规则配置
 */

import React, { useState, useEffect } from 'react'
import { AdminPageWrapper, sceneLinkageApi, AssignUserModal } from '@shared'
import type { SceneLinkage, SceneLinkageSearchParams } from '@shared'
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
import { showErrorMessage } from '@/shared'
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
import { SceneLinkageDetailDrawer } from './SceneLinkageDetailDrawer'
import { SceneLinkageFormModal } from './SceneLinkageFormModal'

const SceneLinkagePage: React.FC = () => {
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<SceneLinkage[]>([])
  const [total, setTotal] = useState(0)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedData, setSelectedData] = useState<SceneLinkage | null>(null)
  const [editingData, setEditingData] = useState<SceneLinkage | null>(null)
  const [searchParams, setSearchParams] = useState<SceneLinkageSearchParams>({
    current: 1,
    size: 10
  })

  // 事件源选项
  const [eventSourceOptions, setEventSourceOptions] = useState<any[]>([])
  
  // 分配用户弹窗状态
  const [assignUserVisible, setAssignUserVisible] = useState(false)

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      const response = await sceneLinkageApi.list(searchParams)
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

  // 加载事件源选项
  const loadEventSourceOptions = async (): Promise<any[]> => {
    try {
      const response = await sceneLinkageApi.getSources()
      if (response.code === 200 && response.data) {
        const dataArray = Array.isArray(response.data) ? response.data : []
        const options = dataArray
          .map((item: any) => {
            const value = item?.id ?? item?.eventSourceId ?? item?.sourceId ?? item?.value
            if (value === undefined || value === null) return null
            const label = item?.name 
              || item?.eventSourceName 
              || item?.sourceName 
              || item?.label 
              || `事件源(${value})`
            return {
              label,
              value
            }
          })
          .filter(Boolean)
        setEventSourceOptions(options as any[])
        return options as any[]
      }
      return []
    } catch (error) {
      console.error('加载事件源失败:', error)
      return []
    }
  }

  const ensureEventSourceOptionsReady = async () => {
    if (eventSourceOptions.length === 0) {
      await loadEventSourceOptions()
    }
  }

  useEffect(() => {
    loadData()
    loadEventSourceOptions()
  }, [searchParams])

  // 操作处理
  const handleView = async (record: SceneLinkage) => {
    try {
      // 调用详情API获取完整数据
      const response = await sceneLinkageApi.detail(record.id!)
      if (response.code === 200 && response.data) {
        const detailData = response.data.data || response.data
        
        // 优先使用详情API返回的事件源名称，如果没有则使用列表中的事件源名称
        let eventSourceName = detailData.eventSourceName || record.eventSourceName
        
        // 如果还是没有，从事件源选项中查找
        if (!eventSourceName && detailData.eventSourceId) {
          // 获取事件源选项（如果还没加载，则加载）
          let options = eventSourceOptions
          if (options.length === 0) {
            options = await loadEventSourceOptions()
          }
          
          // 从事件源选项中查找（支持字符串和数字类型的ID匹配）
          const eventSource = options.find(opt => {
            const optValue = String(opt.value)
            const sourceId = String(detailData.eventSourceId)
            return optValue === sourceId
          })
          
          if (eventSource) {
            eventSourceName = eventSource.label
          }
        }
        
        // 合并数据
        const mergedData: SceneLinkage = {
          ...detailData,
          eventSourceName: eventSourceName || detailData.eventSourceName,
          userName: record.userName || detailData.userName
        }
        
        setSelectedData(mergedData)
        setDrawerVisible(true)
      } else {
        showErrorMessage(message, null, '获取详情失败')
      }
    } catch (error) {
      console.error('获取场景联动详情失败:', error)
      showErrorMessage(message, error, '获取详情失败')
    }
  }

  const handleEdit = async (record: SceneLinkage) => {
    await ensureEventSourceOptionsReady()
    setEditingData(record)
    setModalVisible(true)
  }

  const handleCreate = async () => {
    await ensureEventSourceOptionsReady()
    setEditingData(null)
    setModalVisible(true)
  }

  const handleDelete = async (id: string | number) => {
    try {
      const response = await sceneLinkageApi.delete([id])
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

  const handleToggleStatus = async (record: SceneLinkage) => {
    try {
      const newStatus = record.status === 'enabled' ? 'disabled' : 'enabled'
      const response = await sceneLinkageApi.switch(record.id!, newStatus)
      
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
        ? await sceneLinkageApi.update(params)
        : await sceneLinkageApi.create(params)
      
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
  const handleAssignUser = (sceneLinkage: SceneLinkage) => {
    setSelectedData(sceneLinkage)
    setAssignUserVisible(true)
  }
  
  // 分配用户提交
  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    try {
      await sceneLinkageApi.update({
        id: selectedData!.id,
        name: selectedData!.name,
        eventSourceId: selectedData!.eventSourceId!,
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
  const columns: ColumnsType<SceneLinkage> = [
    {
      title: '场景名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      fixed: 'left',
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
        text ? <Tag color="blue">{text}</Tag> : '-'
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
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record: SceneLinkage) => (
        <Space split={<Divider type="vertical" />}>
          <PermissionButton
            permission="alarm-scene-linkage:edit"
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
        permission="alarm-scene-linkage:add"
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
      title="场景联动管理"
      description="配置场景联动规则，设置触发条件和执行动作"
      headerActions={headerActions}
    >
      {/* 搜索区域 */}
      <Card className="tech-card" style={{ marginBottom: 24 }}>
        <Form layout="inline" onFinish={handleSearch}>
          <Form.Item name="name">
            <Input 
              placeholder="场景名称" 
              prefix={<SearchOutlined />}
              allowClear
              style={{ width: 200 }}
            />
          </Form.Item>
          <Form.Item name="eventSourceId">
            <Select
              placeholder="所属事件源"
              style={{ width: 180 }}
              allowClear
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={eventSourceOptions}
            />
          </Form.Item>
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
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1100 }}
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
      <SceneLinkageDetailDrawer
        open={drawerVisible}
        data={selectedData}
        onClose={() => setDrawerVisible(false)}
        onDelete={handleDelete}
        onToggleStatus={handleToggleStatus}
        onAssignUser={handleAssignUser}
      />

      {/* 新增/编辑弹窗 */}
      <SceneLinkageFormModal
        open={modalVisible}
        editingData={editingData}
        eventSourceOptions={eventSourceOptions}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
      
      {/* 分配用户弹窗 */}
      <AssignUserModal
        visible={assignUserVisible}
        entity={selectedData}
        entityType="场景联动"
        entityFields={[
          { label: '场景名称', value: selectedData?.name }
        ]}
        currentUser={selectedData?.userName}
        onOk={handleAssignUserSubmit}
        onCancel={() => setAssignUserVisible(false)}
      />
    </AdminPageWrapper>
  )
}

export default SceneLinkagePage
