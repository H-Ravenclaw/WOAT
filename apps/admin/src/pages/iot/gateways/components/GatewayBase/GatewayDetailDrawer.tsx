/**
 * 通用网关详情抽屉
 * 适用于所有类型的网关（DTU、MQTT、Modbus、PLC）
 * 样式与产品管理、用户管理保持一致
 */

import React from 'react'
import { Drawer, Tag, Button, Space, Divider, Popconfirm } from 'antd'
import { 
  EditOutlined, 
  DeleteOutlined,
  EnvironmentOutlined,
  UserOutlined
} from '@ant-design/icons'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import type { BaseGateway } from './types'
import './style.scss'

export interface GatewayDetailDrawerProps<T extends BaseGateway = BaseGateway> {
  visible: boolean
  onClose: () => void
  gateway: T | null
  title?: string
  gatewayType?: string // 网关类型标识（DTU、MQTT等）
  onAssignUser?: (gateway: T) => void
  onDelete?: (id: string | number) => void
  extraActions?: React.ReactNode // 额外的操作按钮
}

export function GatewayDetailDrawer<T extends BaseGateway = BaseGateway>({
  visible,
  onClose,
  gateway,
  title = '网关详情',
  gatewayType,
  onAssignUser,
  onDelete,
  extraActions
}: GatewayDetailDrawerProps<T>) {
  if (!gateway) return null

  return (
    <Drawer
      title={
        <div>
          <span>{`${title} - ${gateway.name}`}</span>
          <div className="modal-status-indicator"></div>
        </div>
      }
      placement="right"
      width={480}
      onClose={onClose}
      open={visible}
      className="gateway-detail-drawer"
    >
      <div className="expanded-row-content">
        <div className="advanced-info">
          {/* 网关名称 */}
          <div className="info-item">
            <span className="label">{gatewayType || '网关'}名称:</span>
            <span className="value">{gateway.name}</span>
          </div>

          {/* 设备标识 */}
          {(gateway as any).uid && (
            <div className="info-item">
              <span className="label">设备标识:</span>
              <span className="value">
                <Tag color="blue" style={{ fontFamily: 'monospace' }}>
                  {(gateway as any).uid}
                </Tag>
              </span>
            </div>
          )}

          {/* 设备编号 */}
          <div className="info-item">
            <span className="label">{gatewayType || '设备'}编号:</span>
            <span className="value">
              <Tag color="cyan">{gateway.deviceSn || '-'}</Tag>
            </span>
          </div>

          {/* 设备状态 */}
          <div className="info-item">
            <span className="label">设备状态:</span>
            <span className="value">
              <span className={`status-tag ${gateway.status === 'online' ? 'enabled' : 'disabled'}`}>
                {gateway.status === 'online' ? '在线' : '离线'}
              </span>
            </span>
          </div>

          {/* 所属产品 */}
          <div className="info-item">
            <span className="label">所属产品:</span>
            <span className="value">{gateway.productName || '-'}</span>
          </div>

          {/* 产品编码 */}
          {gateway.productCode && (
            <div className="info-item">
              <span className="label">产品编码:</span>
              <span className="value">
                <Tag color="blue">{gateway.productCode}</Tag>
              </span>
            </div>
          )}

          {/* 驱动实例 */}
          {gateway.gatewayName && (
            <div className="info-item">
              <span className="label">驱动实例:</span>
              <span className="value">{gateway.gatewayName}</span>
            </div>
          )}

          {/* 所属分组 */}
          <div className="info-item">
            <span className="label">所属分组:</span>
            <span className="value">{gateway.deviceGroupName || '-'}</span>
          </div>

          {/* 位置信息 */}
          {gateway.address && (
            <>
              <div className="info-item">
                <span className="label">
                  <EnvironmentOutlined /> 设备地址:
                </span>
                <span className="value">{gateway.address}</span>
              </div>
              {gateway.lon && gateway.lat && (
                <div className="info-item">
                  <span className="label">经纬度:</span>
                  <span className="value">{`${gateway.lon}, ${gateway.lat}`}</span>
                </div>
              )}
            </>
          )}

          {/* 配置信息 */}
          {gateway.config && Object.keys(gateway.config).length > 0 && (
            <>
              {Object.entries(gateway.config).map(([key, value]) => (
                <div className="info-item" key={key}>
                  <span className="label">{key}:</span>
                  <span className="value">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </span>
                </div>
              ))}
            </>
          )}

          {/* 所属用户 */}
          <div className="info-item">
            <span className="label">所属用户:</span>
            <span className="value">
              {gateway.userName ? (
                <Tag color="blue" icon={<UserOutlined />}>{gateway.userName}</Tag>
              ) : (
                <span style={{ color: '#999' }}>未分配</span>
              )}
            </span>
          </div>

          {/* 创建时间 */}
          <div className="info-item">
            <span className="label">创建时间:</span>
            <span className="value">{gateway.createTime || '-'}</span>
          </div>

          {/* 上/下线时间 */}
          {gateway.switchTime && (
            <div className="info-item">
              <span className="label">上/下线时间:</span>
              <span className="value">{gateway.switchTime}</span>
            </div>
          )}

          {/* 操作按钮区域 */}
          <div className="info-actions">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space split={<Divider type="vertical" />}>
                {onAssignUser && (
                  <PermissionButton
                    type="primary"
                    icon={<UserOutlined />}
                    onClick={() => onAssignUser(gateway)}
                    permission="gateways-dtu:assign"
                  >
                    分配用户
                  </PermissionButton>
                )}
                {onDelete && (
                  <PermissionWrapper permissions="gateways-dtu:delete">
                    <Popconfirm
                      title="确定要删除该网关吗？"
                      description="删除后将无法恢复"
                      onConfirm={() => onDelete(gateway.id)}
                      okText="确定"
                      cancelText="取消"
                    >
                      <Button danger icon={<DeleteOutlined />}>
                        删除网关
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

