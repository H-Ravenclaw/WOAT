/**
 * 大屏详情抽屉
 * 提供高级操作：分配用户、分配公司、修改设备、查看大屏
 */

import React, { useState, useCallback } from 'react'
import { Drawer, Space, Button, Modal, Form, Select, Image, App, Spin, Tag, Divider } from 'antd'
import { 
  UserOutlined, 
  SettingOutlined,
  DesktopOutlined,
  ClockCircleOutlined
} from '@ant-design/icons'
import { AssignUserModal, dashboardApi, deviceApi } from '@shared'
import { showErrorMessage } from '@/shared'
import { useAuthStore } from '@/services/store/authStore'
import { hasActionPermission } from '@/components/layouts/menuMapping'
import './drawer-style.scss'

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

interface DashboardDetailDrawerProps {
  visible: boolean
  dashboard: Dashboard | null
  onClose: () => void
  onRefresh: () => void
  onViewDashboard: (dashboard: Dashboard) => void
}

export const DashboardDetailDrawer: React.FC<DashboardDetailDrawerProps> = ({
  visible,
  dashboard,
  onClose,
  onRefresh,
  onViewDashboard,
}) => {
  const { message } = App.useApp()
  const { authMap } = useAuthStore()
  const [form] = Form.useForm()
  
  // 修改设备弹窗
  const [deviceModalVisible, setDeviceModalVisible] = useState(false)
  const [deviceOptions, setDeviceOptions] = useState<any[]>([])
  const [deviceLoading, setDeviceLoading] = useState(false)

  const [assignUserVisible, setAssignUserVisible] = useState(false)

  // 加载设备列表
  const loadDevices = useCallback(async () => {
    setDeviceLoading(true)
    try {
      const res = await deviceApi.list({ size: 9999, current: 1 })
      const rawList = Array.isArray(res.data) 
        ? res.data 
        : (res.data as any)?.records || []
      
      // 只取子设备
      const childDevices = rawList.filter((d: any) => d.deviceType === 'Child')
      
      setDeviceOptions(
        childDevices.map((d: any) => ({
          label: d.name,
          value: d.name,
        }))
      )
    } catch (error) {
      console.error('加载设备列表失败:', error)
      showErrorMessage(message, error, '加载设备列表失败')
    } finally {
      setDeviceLoading(false)
    }
  }, [message])

  // 打开修改设备弹窗
  const handleOpenDeviceModal = useCallback(() => {
    if (!dashboard) return
    
    // 解析设备名称
    const names = dashboard.deviceName 
      ? dashboard.deviceName.split(',').map(s => s.trim()).filter(Boolean)
      : []
    
    form.setFieldsValue({ deviceNames: names })
    setDeviceModalVisible(true)
    loadDevices()
  }, [dashboard, form, loadDevices])

  // 提交修改设备
  const handleSubmitDevice = useCallback(async () => {
    if (!dashboard) return

    try {
      const values = await form.validateFields()
      const deviceNames = Array.isArray(values.deviceNames) ? values.deviceNames : []

      await dashboardApi.update({
        ...dashboard,
        deviceName: deviceNames.join(','),
        deviceNames,
      })
      
      message.success('修改设备成功')
      setDeviceModalVisible(false)
      form.resetFields()
      onRefresh()
    } catch (error) {
      console.error('修改设备失败:', error)
      showErrorMessage(message, error, '修改设备失败')
    }
  }, [dashboard, form, message, onRefresh])

  // 关闭修改设备弹窗
  const handleCancelDeviceModal = useCallback(() => {
    setDeviceModalVisible(false)
    form.resetFields()
  }, [form])

  // 查看大屏
  const handleView = useCallback(() => {
    if (dashboard) {
      onViewDashboard(dashboard)
    }
  }, [dashboard, onViewDashboard])

  // 打开分配用户弹窗
  const handleOpenAssignUser = useCallback(() => {
    if (!dashboard) return
    setAssignUserVisible(true)
  }, [dashboard])

  // 分配用户提交
  const handleAssignUserSubmit = useCallback(async (userId: string | number, userAccount: string) => {
    if (!dashboard) return
    try {
      const deviceNames = dashboard.deviceNames && dashboard.deviceNames.length > 0
        ? dashboard.deviceNames
        : (dashboard.deviceName ? dashboard.deviceName.split(',').map(name => name.trim()).filter(Boolean) : [])

      await dashboardApi.update({
        ...dashboard,
        userId,
        userAccount,
        createBy: userId,
        userName: userAccount,
        deviceNames,
        deviceName: deviceNames.join(','),
      })
      message.success('分配用户成功')
      setAssignUserVisible(false)
      onRefresh()
    } catch (error) {
      console.error('分配用户失败:', error)
      showErrorMessage(message, error, '分配用户失败')
    }
  }, [dashboard, message, onRefresh])

  const handleAssignUserCancel = useCallback(() => {
    setAssignUserVisible(false)
  }, [])

  return (
    <>
      <Drawer
        title={
          <div>
            <span>{`大屏详情 - ${dashboard?.dashboardName || ''}`}</span>
            <div className="modal-status-indicator"></div>
          </div>
        }
        placement="right"
        width={480}
        open={visible}
        onClose={onClose}
        className="dashboard-detail-drawer"
      >
        {dashboard && (
          <div className="expanded-row-content">
            <div className="advanced-info">
              {/* 大屏名称 */}
              <div className="info-item">
                <span className="label">大屏名称:</span>
                <span className="value">{dashboard.dashboardName}</span>
              </div>

              {/* 访问地址 */}
              <div className="info-item">
                <span className="label">访问地址:</span>
                <span className="value">
                  <a href={dashboard.url} target="_blank" rel="noopener noreferrer">
                    {dashboard.url}
                  </a>
                </span>
              </div>

              {/* 关联设备 */}
              <div className="info-item">
                <span className="label">关联设备:</span>
                <span className="value">
                  {dashboard.deviceName ? (
                    <Space wrap size="small">
                      {dashboard.deviceName.split(',').map((name, idx) => (
                        <Tag key={idx} color="blue">{name.trim()}</Tag>
                      ))}
                    </Space>
                  ) : '—'}
                </span>
              </div>

              {/* 创建时间 */}
              <div className="info-item">
                <span className="label">创建时间:</span>
                <span className="value">
                  <ClockCircleOutlined style={{ marginRight: 4 }} />
                  {dashboard.createTime || '—'}
                </span>
              </div>

              {/* 所属用户 */}
              <div className="info-item">
                <span className="label">所属用户:</span>
                <span className="value">
                  {dashboard.userName ? (
                    <Tag color="green">{dashboard.userName}</Tag>
                  ) : '—'}
                </span>
              </div>

              {/* 缩略图 */}
              {dashboard.thumbnail && (
                <>
                  <Divider />
                  <div className="info-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                    <span className="label" style={{ marginBottom: 8 }}>缩略图:</span>
                    <Image 
                      src={fullUrl(dashboard.thumbnail)} 
                      width="100%" 
                      style={{ objectFit: 'cover', borderRadius: 8 }} 
                      preview
                    />
                  </div>
                </>
              )}
            </div>

            <Divider />

            <div className="drawer-actions">
              <Space direction="vertical" style={{ width: '100%' }}>
                {/* 查看大屏 - dashboards:view 权限 */}
                {hasActionPermission('dashboards:view', authMap) && (
                  <Button 
                    type="primary"
                    icon={<DesktopOutlined />}
                    onClick={handleView}
                    block
                  >
                    查看大屏
                  </Button>
                )}
                
                {/* 修改设备 - dashboards:edit 权限 */}
                {hasActionPermission('dashboards:edit', authMap) && (
                  <Button 
                    icon={<SettingOutlined />}
                    onClick={handleOpenDeviceModal}
                    block
                  >
                    修改设备
                  </Button>
                )}
                
                {/* 分配用户 */}
                {hasActionPermission('dashboards:assign', authMap) && (
                  <Button 
                    type="primary"
                    icon={<UserOutlined />}
                    onClick={handleOpenAssignUser}
                    block
                  >
                    分配用户
                  </Button>
                )}
              </Space>
            </div>
          </div>
        )}
      </Drawer>

      {/* 分配用户弹窗 */}
      {dashboard && (
        <AssignUserModal
          visible={assignUserVisible}
          entity={{ id: dashboard.id, name: dashboard.dashboardName }}
          entityType="大屏"
          entityFields={[
            { label: '访问地址', value: dashboard.url },
            { label: '关联设备', value: dashboard.deviceName || '-' }
          ]}
          currentUser={dashboard.userName}
          onOk={handleAssignUserSubmit}
          onCancel={handleAssignUserCancel}
        />
      )}

      {/* 修改设备弹窗 */}
      <Modal
        title="修改设备"
        open={deviceModalVisible}
        onOk={handleSubmitDevice}
        onCancel={handleCancelDeviceModal}
        width={600}
      >
        <Spin spinning={deviceLoading}>
          <Form form={form} layout="vertical">
            <Form.Item 
              label="选择设备" 
              name="deviceNames"
              rules={[{ required: false }]}
            >
              <Select
                mode="multiple"
                placeholder="请选择设备"
                options={deviceOptions}
                notFoundContent={deviceLoading ? '加载中...' : '暂无可选设备'}
                showSearch
                filterOption={(input, option) =>
                  String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
              />
            </Form.Item>
          </Form>
        </Spin>
      </Modal>
    </>
  )
}

