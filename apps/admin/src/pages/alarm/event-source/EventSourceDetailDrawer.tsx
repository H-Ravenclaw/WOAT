/**
 * 事件源详情抽屉 - 仅用于查看详情
 */

import React from 'react'
import { 
  Drawer, 
  Button,
  Space,
  Divider,
  Tag,
  Popconfirm
} from 'antd'
import { DeleteOutlined, UserOutlined } from '@ant-design/icons'
import type { EventSource } from '@shared'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import { getCronLabel } from '../utils/cronUtils'
import '../../iot/devices/components/DeviceBase/style.scss'

interface EventSourceDetailDrawerProps {
  open: boolean
  data: EventSource | null
  onClose: () => void
  onDelete?: (id: string | number) => void
  onToggleStatus?: (record: EventSource) => void
  onAssignUser?: (record: EventSource) => void
}

export const EventSourceDetailDrawer: React.FC<EventSourceDetailDrawerProps> = ({
  open,
  data,
  onClose,
  onDelete,
  onToggleStatus,
  onAssignUser
}) => {
  if (!data) return null

  return (
    <Drawer
      title={
        <div>
          <span>{`事件源详情 - ${data.name}`}</span>
          <div className="modal-status-indicator"></div>
        </div>
      }
      placement="right"
      width={480}
      open={open}
      onClose={onClose}
      className="device-detail-drawer"
    >
      <div className="expanded-row-content">
        <div className="advanced-info">
          {/* 事件源名称 */}
          <div className="info-item">
            <span className="label">事件源名称:</span>
            <span className="value">{data.name}</span>
          </div>

          {/* 事件源类型 */}
          <div className="info-item">
            <span className="label">事件源类型:</span>
            <span className="value">
              <Tag color="blue">{data.typeName || '-'}</Tag>
            </span>
          </div>

          {/* 所属产品 */}
          <div className="info-item">
            <span className="label">所属产品:</span>
            <span className="value">
              {data.productNames && data.productNames.length > 0 ? (
                <Space wrap size="small">
                  {data.productNames.map((name, idx) => (
                    <Tag key={idx} color="purple">{name}</Tag>
                  ))}
                </Space>
              ) : '-'}
            </span>
          </div>

          {/* 设备分组 */}
          <div className="info-item">
            <span className="label">设备分组:</span>
            <span className="value">
              {data.deviceGroupNames && data.deviceGroupNames.length > 0 ? (
                <Space wrap size="small">
                  {data.deviceGroupNames.map((name, idx) => (
                    <Tag key={idx} color="cyan">{name}</Tag>
                  ))}
                </Space>
              ) : (
                <span style={{ color: '#999' }}>全部设备</span>
              )}
            </span>
          </div>

          {/* 采集周期 */}
          <div className="info-item">
            <span className="label">采集周期:</span>
            <span className="value">
              <Tag color="geekblue">{data.cron ? getCronLabel(data.cron) : '-'}</Tag>
            </span>
          </div>

          {/* 状态 */}
          <div className="info-item">
            <span className="label">状态:</span>
            <span className="value">
              <span className={`status-tag ${data.status === 'enabled' ? 'enabled' : 'disabled'}`}>
                {data.status === 'enabled' ? '启用' : '停用'}
              </span>
            </span>
          </div>

          {/* 所属用户 */}
          <div className="info-item">
            <span className="label">所属用户:</span>
            <span className="value">
              {data.userName ? (
                <Tag color="blue" icon={<UserOutlined />}>{data.userName}</Tag>
              ) : (
                <span style={{ color: '#999' }}>未分配</span>
              )}
            </span>
          </div>

          {/* 创建时间 */}
          {data.createTime && (
            <div className="info-item">
              <span className="label">创建时间:</span>
              <span className="value">{data.createTime}</span>
            </div>
          )}

          {/* 备注 */}
          {data.reason && (
            <div className="info-item">
              <span className="label">备注:</span>
              <span className="value">{data.reason}</span>
            </div>
          )}
        </div>

        <Divider />

        {/* 操作按钮 */}
        <div className="info-actions">
          <Space direction="vertical" style={{ width: '100%' }}>
            {onAssignUser && (
              <PermissionButton
                permission="alarm-event-source:assignUser"
                block
                icon={<UserOutlined />}
                onClick={() => onAssignUser(data)}
              >
                分配用户
              </PermissionButton>
            )}

            {onToggleStatus && (
              <PermissionButton
                permission="alarm-event-source:switch"
                block
                onClick={() => onToggleStatus(data)}
              >
                {data.status === 'enabled' ? '停用事件源' : '启用事件源'}
              </PermissionButton>
            )}

            {onDelete && (
              <PermissionWrapper permissions="alarm-event-source:delete">
                <Popconfirm
                  title="确定删除此事件源吗？"
                  description="注：将一并删除相关的场景联动配置"
                  onConfirm={() => {
                    onDelete(data.id!)
                    onClose()
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button block danger icon={<DeleteOutlined />}>
                    删除事件源
                  </Button>
                </Popconfirm>
              </PermissionWrapper>
            )}
          </Space>
        </div>
      </div>
    </Drawer>
  )
}
