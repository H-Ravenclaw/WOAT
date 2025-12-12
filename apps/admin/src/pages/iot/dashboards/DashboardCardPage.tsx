/**
 * 大屏管理页面 - 卡片式视图
 * 参考demo项目和DTU设备卡片式设计
 */

import React, { useState, useEffect, useCallback } from 'react'
import { 
  AdminPageWrapper, 
  dashboardApi,
  AssignUserModal,
} from '@shared'
import { showErrorMessage } from '@/shared'
import { PermissionButton } from '@/components/PermissionButton'
import { useAuthStore } from '@/services/store/authStore'
import { hasActionPermission } from '@/components/layouts/menuMapping'
import {
  Card, 
  Row, 
  Col, 
  Tag, 
  Space, 
  Button, 
  Statistic, 
  Avatar,
  Tooltip,
  Empty,
  Spin,
  Input,
  Select,
  App,
  Modal,
  Form,
  Popconfirm,
  Image,
  Upload
} from 'antd'
import { 
  AppstoreOutlined,
  ReloadOutlined,
  UserOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  ApiOutlined,
  DesktopOutlined,
  CloudUploadOutlined,
  UpOutlined,
  SettingOutlined
} from '@ant-design/icons'
import { DashboardDetailDrawer } from './components/DashboardDetailDrawer'
import { useDeviceOptions } from '../hooks/useDeviceOptions'
import type { UploadFile } from 'antd/es/upload/interface'
import './card-style.scss'

const { TextArea } = Input

// 获取完整URL（用于图片等静态资源）
const fullUrl = (path?: string): string => {
  if (!path) return ''
  const p = String(path)
  if (/^https?:\/\//i.test(p)) return p
  
  // 对于图片等静态资源，仍然使用 API 地址
  const base = import.meta.env.VITE_API_BASE_URL || ''
  const cleanBase = base.replace(/\/$/, '')
  const cleanPath = p.replace(/^\/+/, '')
  
  return cleanBase ? `${cleanBase}/${cleanPath}` : p
}

interface Dashboard {
  id: string | number
  dashboardName: string
  deviceName?: string
  deviceNames?: string[]
  url: string
  thumbnail?: string
  createTime?: string
  tenantId?: string | number
  tenantName?: string
  userId?: string | number
  userName?: string
  userAccount?: string
}

const DashboardCardPage: React.FC = () => {
  const { message } = App.useApp()
  const { authMap } = useAuthStore()
  const [form] = Form.useForm()
  
  // 状态管理
  const [loading, setLoading] = useState(false)
  const [dashboards, setDashboards] = useState<Dashboard[]>([])
  const [filteredDashboards, setFilteredDashboards] = useState<Dashboard[]>([])
  const [totalCount, setTotalCount] = useState(0)
  
  // 搜索过滤
  const [searchKeyword, setSearchKeyword] = useState('')
  const [deviceFilter, setDeviceFilter] = useState<string | undefined>(undefined)
  
  // 弹窗状态
  const [modalVisible, setModalVisible] = useState(false)
  const [editMode, setEditMode] = useState<'add' | 'edit'>('add')
  const [selectedDashboard, setSelectedDashboard] = useState<Dashboard | null>(null)
  
  // 详情抽屉
  const [drawerVisible, setDrawerVisible] = useState(false)
  
  // 分配用户
  const [assignUserVisible, setAssignUserVisible] = useState(false)
  
  // 显示回到顶部按钮
  const [showBackTop, setShowBackTop] = useState(false)
  
  // 加载设备选项
  const { deviceOptions, loading: deviceLoading } = useDeviceOptions({ deviceType: 'Child' })

  // 加载数据
  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await dashboardApi.list({ current: 1, size: 10000 })
      const records = (res.data as any)?.records || []
      
      // 转换数据
      const transformedData = records.map((record: any) => {
        const deviceName = record.deviceName || ''
        const deviceNames = deviceName 
          ? deviceName.split(',').map((n: string) => n.trim()).filter(Boolean) 
          : []
        return {
          ...record,
          deviceNames,
        }
      })
      
      setDashboards(transformedData)
      setFilteredDashboards(transformedData)
      setTotalCount(transformedData.length)
    } catch (error) {
      console.error('加载大屏列表失败:', error)
      showErrorMessage(message, error, '加载数据失败')
    } finally {
      setLoading(false)
    }
  }, [message])

  // 初始加载
  useEffect(() => {
    loadData()
  }, [loadData])

  // 搜索过滤
  useEffect(() => {
    let filtered = dashboards

    // 关键词搜索
    if (searchKeyword) {
      filtered = filtered.filter(d => 
        d.dashboardName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        (d.deviceName && d.deviceName.toLowerCase().includes(searchKeyword.toLowerCase()))
      )
    }

    // 设备过滤
    if (deviceFilter) {
      filtered = filtered.filter(d => 
        d.deviceName && d.deviceName.includes(deviceFilter)
      )
    }

    setFilteredDashboards(filtered)
  }, [searchKeyword, deviceFilter, dashboards])

  // 监听滚动
  useEffect(() => {
    const handleScroll = () => {
      setShowBackTop(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // 回到顶部
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // 新增
  const handleAdd = () => {
    form.resetFields()
    setEditMode('add')
    setSelectedDashboard(null)
    setModalVisible(true)
  }

  // 编辑
  const handleEdit = (dashboard: Dashboard) => {
    form.setFieldsValue({
      ...dashboard,
      deviceNames: dashboard.deviceNames || [],
    })
    setEditMode('edit')
    setSelectedDashboard(dashboard)
    setModalVisible(true)
  }

  // 删除
  const handleDelete = async (id: string | number) => {
    try {
      await dashboardApi.delete([id])
      message.success('删除成功')
      loadData()
    } catch (error) {
      console.error('删除失败:', error)
      showErrorMessage(message, error, '删除失败')
    }
  }

  // 保存
  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const deviceNames = Array.isArray(values.deviceNames) ? values.deviceNames : []
      
      const data = {
        ...values,
        deviceName: deviceNames.join(','),
        deviceNames,
      }

      if (editMode === 'add') {
        await dashboardApi.create(data)
        message.success('新增成功')
      } else if (selectedDashboard) {
        await dashboardApi.update({
          ...selectedDashboard,
          ...data,
        })
        message.success('修改成功')
      }

      setModalVisible(false)
      form.resetFields()
      loadData()
    } catch (error) {
      console.error('保存失败:', error)
      showErrorMessage(message, error, '保存失败')
    }
  }

  // 查看详情
  const handleViewDetail = (dashboard: Dashboard) => {
    setSelectedDashboard(dashboard)
    setDrawerVisible(true)
  }

  // 查看大屏
  const handleViewDashboard = (dashboard: Dashboard) => {
    const raw = String(dashboard?.url || '').trim()
    if (!raw) {
      message.warning('无有效访问地址')
      return
    }
    
    if (/^https?:\/\//i.test(raw)) {
      window.open(raw, '_blank')
      return
    }
    
    // 获取 portal 应用地址
    const portalBase = (import.meta.env.VITE_PORTAL_URL || '').replace(/\/$/, '')
    const url = raw.replace(/^\/+/, '')
    
    if (!portalBase) {
      message.warning('未配置Portal应用地址')
      return
    }
    
    const deviceName = dashboard.deviceName || ''
    // ✅ 修复：添加 /dashboard 前缀（Portal 的 base 路径）
    const target = deviceName 
      ? `${portalBase}/dashboard/screens/${url}?params=${encodeURIComponent(btoa(deviceName))}`
      : `${portalBase}/dashboard/screens/${url}`
    
    // window.open(target, '_blank')
    window.open(target, '_blank')
  }

  // 分配用户
  const handleAssignUser = (dashboard: Dashboard) => {
    setSelectedDashboard(dashboard)
    setAssignUserVisible(true)
  }

  const handleAssignUserSubmit = async (userId: string | number, userAccount: string) => {
    if (!selectedDashboard) return

    const existingDeviceNames = selectedDashboard.deviceNames && selectedDashboard.deviceNames.length > 0
      ? selectedDashboard.deviceNames
      : (selectedDashboard.deviceName
          ? selectedDashboard.deviceName.split(',').map(name => name.trim()).filter(Boolean)
          : [])

    const payload = {
      ...selectedDashboard,
      userId,
      userAccount,
      createBy: userId,
      userName: userAccount,
      deviceNames: existingDeviceNames,
      deviceName: existingDeviceNames.join(','),
    }

    try {
      await dashboardApi.update(payload)
      message.success('分配用户成功')
      setAssignUserVisible(false)
      loadData()
    } catch (error) {
      console.error('分配用户失败:', error)
      showErrorMessage(message, error, '分配用户失败')
    }
  }

  const handleThumbnailBeforeUpload = async (file: File) => {
    try {
      const res = await dashboardApi.uploadThumbnail(file)
      const url = res.data?.url
      if (url) {
        form.setFieldsValue({ thumbnail: url })
        message.success('缩略图上传成功')
      } else {
        message.error('缩略图上传失败')
      }
    } catch (error) {
      console.error('上传缩略图失败:', error)
      showErrorMessage(message, error, '上传缩略图失败')
    }
    return false
  }

  // 渲染大屏卡片
  const renderDashboardCard = (dashboard: Dashboard) => {
    // 根据权限动态构建操作按钮
    const actions = []
    
    // 查看详情 - dashboards:view 权限
    if (hasActionPermission('dashboards:view', authMap)) {
      actions.push(
        <Tooltip title="查看详情" key="detail">
          <EyeOutlined onClick={() => handleViewDetail(dashboard)} />
        </Tooltip>
      )
    }
    
    // 查看大屏 - dashboards:view 权限
    if (hasActionPermission('dashboards:view', authMap)) {
      actions.push(
        <Tooltip title="查看大屏" key="view">
          <DesktopOutlined onClick={() => handleViewDashboard(dashboard)} />
        </Tooltip>
      )
    }
    
    // 编辑 - dashboards:edit 权限
    if (hasActionPermission('dashboards:edit', authMap)) {
      actions.push(
        <Tooltip title="编辑" key="edit">
          <EditOutlined onClick={() => handleEdit(dashboard)} />
        </Tooltip>
      )
    }
    
    // 删除 - dashboards:delete 权限
    if (hasActionPermission('dashboards:delete', authMap)) {
      actions.push(
        <Popconfirm
          title="确定删除此大屏吗？"
          onConfirm={() => handleDelete(dashboard.id)}
          okText="确定"
          cancelText="取消"
          key="delete"
        >
          <DeleteOutlined />
        </Popconfirm>
      )
    }
    
    return (
      <Col key={dashboard.id} xs={24} sm={12} md={12} lg={8} xl={6}>
        <Card
          className="dashboard-card"
          hoverable
          cover={
            dashboard.thumbnail ? (
              <div className="dashboard-thumbnail">
                <Image 
                  src={fullUrl(dashboard.thumbnail)} 
                  alt={dashboard.dashboardName}
                  preview
                  style={{ width: '100%', height: 200, objectFit: 'cover' }}
                />
              </div>
            ) : (
              <div className="dashboard-thumbnail-placeholder">
                <DesktopOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />
              </div>
            )
          }
          actions={actions}
        >
        <Card.Meta
          title={
            <div className="dashboard-name">
              {dashboard.dashboardName}
            </div>
          }
          description={
            <div className="dashboard-info">
              <div className="info-item">
                <ApiOutlined style={{ color: '#1890ff', marginRight: 4 }} />
                <span className="info-label">关联设备:</span>
                <span className="info-value">
                  {dashboard.deviceNames && dashboard.deviceNames.length > 0 ? (
                    <Space wrap size="small">
                      {dashboard.deviceNames.slice(0, 2).map((name, idx) => (
                        <Tag key={idx} color="blue" style={{ fontSize: 11 }}>
                          {name}
                        </Tag>
                      ))}
                      {dashboard.deviceNames.length > 2 && (
                        <Tag color="default" style={{ fontSize: 11 }}>
                          +{dashboard.deviceNames.length - 2}
                        </Tag>
                      )}
                    </Space>
                  ) : '—'}
                </span>
              </div>
              
              <div className="info-item">
                <UserOutlined style={{ color: '#52c41a', marginRight: 4 }} />
                <span className="info-label">所属用户:</span>
                <span className="info-value">{dashboard.userName || '—'}</span>
              </div>
            </div>
          }
        />
        </Card>
      </Col>
    )
  }

  // 头部操作按钮
  const headerActions = (
    <Space size="middle" wrap>
      <PermissionButton
        type="primary"
        icon={<PlusOutlined />}
        onClick={handleAdd}
        permission="dashboards:add"
      >
        新增大屏
      </PermissionButton>
      <Input
        placeholder="搜索大屏名称或设备名称"
        prefix={<SearchOutlined />}
        value={searchKeyword}
        onChange={(e) => setSearchKeyword(e.target.value)}
        style={{ width: 260 }}
        allowClear
      />
      <Select
        placeholder="选择设备"
        value={deviceFilter}
        onChange={setDeviceFilter}
        style={{ width: 180 }}
        allowClear
        options={deviceOptions}
        loading={deviceLoading}
        showSearch
        filterOption={(input, option) =>
          String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
        }
      />
      <Button
        icon={<ReloadOutlined />}
        onClick={loadData}
      >
        刷新
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper 
      title="大屏管理" 
      description="管理数据大屏，包括新增、编辑、删除和查看"
      headerActions={headerActions}
    >
      {/* 顶部统计 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={8}>
          <Card className="stat-card">
            <Statistic
              title="大屏总数"
              value={totalCount}
              prefix={<AppstoreOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card className="stat-card">
            <Statistic
              title="已关联设备"
              value={dashboards.filter(d => d.deviceNames && d.deviceNames.length > 0).length}
              prefix={<ApiOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card className="stat-card">
            <Statistic
              title="未关联设备"
              value={dashboards.filter(d => !d.deviceNames || d.deviceNames.length === 0).length}
              prefix={<DesktopOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 大屏卡片列表 */}
      <Spin spinning={loading}>
        {filteredDashboards.length > 0 ? (
          <Row gutter={[24, 24]}>
            {filteredDashboards.map(renderDashboardCard)}
          </Row>
        ) : (
          <Empty description="暂无大屏数据" />
        )}
      </Spin>

      {/* 新增/编辑弹窗 */}
      <Modal
        title={editMode === 'add' ? '新增大屏' : '编辑大屏'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        width={600}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="大屏名称"
            name="dashboardName"
            rules={[{ required: true, message: '请输入大屏名称' }]}
          >
            <Input placeholder="请输入大屏名称" maxLength={64} />
          </Form.Item>

          <Form.Item
            label="选择设备"
            name="deviceNames"
          >
            <Select
              mode="multiple"
              placeholder="请选择设备"
              options={deviceOptions}
              loading={deviceLoading}
              allowClear
              showSearch
              filterOption={(input, option) =>
                String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            label="访问地址"
            name="url"
            rules={[{ required: true, message: '请输入访问地址' }]}
          >
            <Input placeholder="请输入访问地址" maxLength={360} />
          </Form.Item>

          <Form.Item
            label="缩略图URL"
            name="thumbnail"
            extra="请输入图片地址或上传图片后获取URL"
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Input placeholder="请输入缩略图URL" maxLength={360} />
              <Upload
                beforeUpload={handleThumbnailBeforeUpload}
                showUploadList={false}
                accept="image/*"
              >
                <Button icon={<CloudUploadOutlined />}>上传图片</Button>
              </Upload>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情抽屉 */}
      <DashboardDetailDrawer
        visible={drawerVisible}
        dashboard={selectedDashboard}
        onClose={() => {
          setDrawerVisible(false)
          setSelectedDashboard(null)
        }}
        onRefresh={loadData}
        onViewDashboard={handleViewDashboard}
      />

      {/* 分配用户弹窗 */}
      <AssignUserModal
        visible={assignUserVisible}
        entity={selectedDashboard ? {
          id: selectedDashboard.id,
          name: selectedDashboard.dashboardName
        } : null}
        entityType="大屏"
        onOk={handleAssignUserSubmit}
        onCancel={() => setAssignUserVisible(false)}
      />

      {/* 回到顶部按钮 */}
      {showBackTop && (
        <button className="back-to-top" onClick={scrollToTop}>
          <UpOutlined />
        </button>
      )}
    </AdminPageWrapper>
  )
}

export default DashboardCardPage


