/**
 * 产品详情抽屉组件
 */

import React from 'react'
import { Drawer, Tag, Space, Divider, Button, Popconfirm } from 'antd'
import { 
  PoweroffOutlined, 
  SettingOutlined, 
  UserOutlined, 
  DeleteOutlined 
} from '@ant-design/icons'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import { DEVICE_TYPE_MAP, CTRL_MODE_MAP } from '../constants'
import type { Product } from '../types'

interface ProductDetailDrawerProps {
  visible: boolean
  onClose: () => void
  product: Product | null
  onConfigModel: (product: Product) => void
  onSwitchStatus: (product: Product) => void
  onAssignUser: (product: Product) => void
  onDelete: (id: string | number) => void
  canManageActions?: boolean
}

export const ProductDetailDrawer: React.FC<ProductDetailDrawerProps> = ({
  visible,
  onClose,
  product,
  onConfigModel,
  onSwitchStatus,
  onAssignUser,
  onDelete,
  canManageActions = true
}) => {
  if (!product) return null

  return (
    <Drawer
      title={
        <div>
          <span>{`产品详情 - ${product.name}`}</span>
          <div className="modal-status-indicator"></div>
        </div>
      }
      placement="right"
      width={480}
      onClose={onClose}
      open={visible}
      className="product-detail-drawer"
    >
      <div className="expanded-row-content">
        <div className="advanced-info">
          <div className="info-item">
            <span className="label">产品名称:</span>
            <span className="value">{product.name}</span>
          </div>
          <div className="info-item">
            <span className="label">产品代码:</span>
            <span className="value">
              <Tag color="blue">{product.code || '-'}</Tag>
            </span>
          </div>
          <div className="info-item">
            <span className="label">产品状态:</span>
            <span className="value">
              <span className={`status-tag ${product.status === 'enabled' ? 'enabled' : 'disabled'}`}>
                {product.status === 'enabled' ? '启用' : '停用'}
              </span>
            </span>
          </div>
          <div className="info-item">
            <span className="label">所属用户:</span>
            <span className="value">
              {product.createBy === 0 || product.createBy === '0' ? (
                <Tag icon={<UserOutlined />}>系统默认</Tag>
              ) : product.userName ? (
                <Tag color="blue" icon={<UserOutlined />}>{product.userName}</Tag>
              ) : (
                <span style={{ color: '#999' }}>未分配</span>
              )}
            </span>
          </div>
          <div className="info-item">
            <span className="label">协议驱动:</span>
            <span className="value">{product.protocolName || '-'}</span>
          </div>
          <div className="info-item">
            <span className="label">产品类型:</span>
            <span className="value">{product.typeName || '-'}</span>
          </div>
          <div className="info-item">
            <span className="label">设备类型:</span>
            <span className="value">
              {(() => {
                const config = DEVICE_TYPE_MAP[product.deviceTypeName || ''] || { 
                  color: 'default', 
                  text: product.deviceTypeName || '-' 
                }
                return <Tag color={config.color}>{config.text}</Tag>
              })()}
            </span>
          </div>
          <div className="info-item">
            <span className="label">操作方式:</span>
            <span className="value">
              {CTRL_MODE_MAP[product.ctrlMode || ''] || product.ctrlMode || '-'}
            </span>
          </div>
          <div className="info-item">
            <span className="label">产品说明:</span>
            <span className="value">{product.remark || '无'}</span>
          </div>
          
          {canManageActions && (
            <div className="info-actions" style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #f0f0f0' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Space split={<Divider type="vertical" />}>
                  <PermissionButton
                    permission="products:status"
                    type="primary"
                    danger={product.status === 'enabled'}
                    icon={<PoweroffOutlined />}
                    style={product.status === 'disabled' ? { 
                      backgroundColor: '#52c41a', 
                      borderColor: '#52c41a'
                    } : undefined}
                    onClick={() => onSwitchStatus(product)}
                  >
                    {product.status === 'enabled' ? '停用产品' : '启用产品'}
                  </PermissionButton>
                  <PermissionButton
                    permission="products:config"
                    type="primary"
                    icon={<SettingOutlined />}
                    onClick={() => onConfigModel(product)}
                  >
                    配置物模型
                  </PermissionButton>
                </Space>
                <Space split={<Divider type="vertical" />}>
                  <PermissionButton
                    permission="products:assign"
                    icon={<UserOutlined />}
                    onClick={() => onAssignUser(product)}
                  >
                    分配用户
                  </PermissionButton>
                  <PermissionWrapper permissions="products:delete">
                    <Popconfirm
                      title="确定要删除这个产品吗？"
                      onConfirm={() => onDelete(product.id)}
                      okText="确定"
                      cancelText="取消"
                    >
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                      >
                        删除产品
                      </Button>
                    </Popconfirm>
                  </PermissionWrapper>
                </Space>
              </Space>
            </div>
          )}
        </div>
      </div>
    </Drawer>
  )
}
