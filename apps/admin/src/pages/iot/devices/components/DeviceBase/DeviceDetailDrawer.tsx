/**
 * 设备详情抽屉组件
 * 通用的设备详情展示组件
 */

import React from 'react'
import { Drawer, Space, Button, Popconfirm, Tag, Divider } from 'antd'
import { 
  EditOutlined, 
  DeleteOutlined, 
  UserOutlined,
  EnvironmentOutlined 
} from '@ant-design/icons'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import type { BaseDevice } from './types'
import './style.scss'

export interface DeviceDetailDrawerProps<T extends BaseDevice = BaseDevice> {
  visible: boolean
  onClose: () => void
  device: T | null
  title?: string
  deviceType?: string // 设备类型标识（DTU、MQTT等）
  onEdit?: (device: T) => void
  onAssignUser?: (device: T) => void
  onDelete?: (id: string | number) => void
  extraActions?: React.ReactNode // 额外的操作按钮
}

export function DeviceDetailDrawer<T extends BaseDevice = BaseDevice>({
  visible,
  onClose,
  device,
  title = '设备详情',
  deviceType,
  onEdit,
  onAssignUser,
  onDelete,
  extraActions
}: DeviceDetailDrawerProps<T>) {
  if (!device) return null

  return (
    <Drawer
      title={
        <div>
          <span>{`${title} - ${device.name}`}</span>
          <div className="modal-status-indicator"></div>
        </div>
      }
      placement="right"
      width={480}
      onClose={onClose}
      open={visible}
      className="device-detail-drawer"
    >
      <div className="expanded-row-content">
        <div className="advanced-info">
          {/* 设备编号 */}
          <div className="info-item">
            <span className="label">设备编号:</span>
            <span className="value">{device.deviceSn || '-'}</span>
          </div>

          {/* 所属产品 */}
          <div className="info-item">
            <span className="label">所属产品:</span>
            <span className="value">
              {device.productName ? (
                <Tag color="blue">{device.productName}</Tag>
              ) : '-'}
            </span>
          </div>

          {/* 设备类型 */}
          {device.deviceTypeName && (
            <div className="info-item">
              <span className="label">设备类型:</span>
              <span className="value">
                <Tag color="orange">{device.deviceTypeName}</Tag>
              </span>
            </div>
          )}

          {/* 所属网关 */}
          {device.pname && (
            <div className="info-item">
              <span className="label">所属网关:</span>
              <span className="value">
                <Tag color="purple">{device.pname}</Tag>
              </span>
            </div>
          )}

          {/* 设备分组 */}
          <div className="info-item">
            <span className="label">设备分组:</span>
            <span className="value">
              {device.deviceGroupName ? (
                <Tag color="cyan">{device.deviceGroupName}</Tag>
              ) : '-'}
            </span>
          </div>

          {/* 设备状态 */}
          <div className="info-item">
            <span className="label">设备状态:</span>
            <span className="value">
              <span className={`status-tag ${device.status === 'online' ? 'enabled' : 'disabled'}`}>
                {device.status === 'online' ? '在线' : '离线'}
              </span>
            </span>
          </div>

          {/* 上下线时间 */}
          {device.switchTime && (
            <div className="info-item">
              <span className="label">上下线时间:</span>
              <span className="value">{device.switchTime}</span>
            </div>
          )}

          {/* 所属用户 */}
          <div className="info-item">
            <span className="label">所属用户:</span>
            <span className="value">
              {device.userName ? (
                <Tag color="blue" icon={<UserOutlined />}>{device.userName}</Tag>
              ) : (
                <span style={{ color: '#999' }}>未分配</span>
              )}
            </span>
          </div>

          {/* 设备地址 */}
          {device.address && (
            <div className="info-item">
              <span className="label">设备地址:</span>
              <span className="value">
                <EnvironmentOutlined style={{ marginRight: 4 }} />
                {device.address}
              </span>
            </div>
          )}

          {/* 备注 */}
          {device.remark && (
            <div className="info-item">
              <span className="label">备注:</span>
              <span className="value">{device.remark}</span>
            </div>
          )}

          {/* 创建时间 */}
          {device.createTime && (
            <div className="info-item">
              <span className="label">创建时间:</span>
              <span className="value">{device.createTime}</span>
            </div>
          )}

          {/* 更新时间 */}
          {device.updateTime && (
            <div className="info-item">
              <span className="label">更新时间:</span>
              <span className="value">{device.updateTime}</span>
            </div>
          )}

          {/* 操作按钮区域 */}
          <div className="info-actions">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space split={<Divider type="vertical" />}>
                {onEdit && (
                  <PermissionButton
                    permission="devices-dtu:edit"
                    type="primary" 
                    icon={<EditOutlined />}
                    onClick={() => onEdit(device)}
                  >
                    编辑设备
                  </PermissionButton>
                )}
                {onAssignUser && (
                  <PermissionButton 
                    permission="devices-dtu:assign"
                    icon={<UserOutlined />}
                    onClick={() => onAssignUser(device)}
                  >
                    分配用户
                  </PermissionButton>
                )}
                {onDelete && (
                  <PermissionWrapper permissions="devices-dtu:delete">
                    <Popconfirm
                      title="确定要删除该设备吗？"
                      description="删除后将无法恢复"
                      onConfirm={() => onDelete(device.id)}
                      okText="确定"
                      cancelText="取消"
                    >
                      <Button danger icon={<DeleteOutlined />}>
                        删除设备
                      </Button>
                    </Popconfirm>
                  </PermissionWrapper>
                )}
                {extraActions}
              </Space>
            </Space>
          </div>
        </div>
      </div>
    </Drawer>
  )
}

export default DeviceDetailDrawer

