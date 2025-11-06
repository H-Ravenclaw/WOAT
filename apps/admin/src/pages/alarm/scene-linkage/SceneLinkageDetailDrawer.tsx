/**
 * 场景联动详情抽屉 - 仅用于查看详情
 */

import React, { useState } from 'react'
import { 
  Drawer, 
  Button,
  Space,
  Divider,
  Tag,
  Popconfirm
} from 'antd'
import { DeleteOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons'
import type { SceneLinkage } from '@shared'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import { RuleConfigDrawer } from './RuleConfigDrawer'
import '../../iot/devices/components/DeviceBase/style.scss'

interface SceneLinkageDetailDrawerProps {
  open: boolean
  data: SceneLinkage | null
  onClose: () => void
  onDelete?: (id: string | number) => void
  onToggleStatus?: (record: SceneLinkage) => void
  onAssignUser?: (record: SceneLinkage) => void
}

export const SceneLinkageDetailDrawer: React.FC<SceneLinkageDetailDrawerProps> = ({
  open,
  data,
  onClose,
  onDelete,
  onToggleStatus,
  onAssignUser
}) => {
  const [ruleDrawerOpen, setRuleDrawerOpen] = useState(false)

  if (!data) return null

  return (
    <>
      <Drawer
        title={
          <div>
            <span>{`场景联动详情 - ${data.name}`}</span>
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
            {/* 场景名称 */}
            <div className="info-item">
              <span className="label">场景名称:</span>
              <span className="value">{data.name}</span>
            </div>

            {/* 所属事件源 */}
            <div className="info-item">
              <span className="label">所属事件源:</span>
              <span className="value">
                {data.eventSourceName ? (
                  <Tag color="blue">{data.eventSourceName}</Tag>
                ) : '-'}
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
          </div>

          <Divider />

          {/* 操作按钮 */}
          <div className="info-actions">
            <Space direction="vertical" style={{ width: '100%' }}>
              <PermissionButton
                permission="alarm-scene-linkage:edit"
                block 
                type="primary"
                icon={<SettingOutlined />}
                onClick={() => setRuleDrawerOpen(true)}
              >
                配置联动规则
              </PermissionButton>
              
              {onAssignUser && (
                <PermissionButton
                  permission="alarm-scene-linkage:assignUser"
                  block
                  icon={<UserOutlined />}
                  onClick={() => onAssignUser(data)}
                >
                  分配用户
                </PermissionButton>
              )}
              
              {onToggleStatus && (
                <PermissionButton
                  permission="alarm-scene-linkage:switch"
                  block
                  onClick={() => onToggleStatus(data)}
                >
                  {data.status === 'enabled' ? '停用场景联动' : '启用场景联动'}
                </PermissionButton>
              )}

              {onDelete && (
                <PermissionWrapper permissions="alarm-scene-linkage:delete">
                  <Popconfirm
                    title="确定删除此场景联动吗？"
                    onConfirm={() => {
                      onDelete(data.id!)
                      onClose()
                    }}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button block danger icon={<DeleteOutlined />}>
                      删除场景联动
                    </Button>
                  </Popconfirm>
                </PermissionWrapper>
              )}
            </Space>
          </div>
        </div>
      </Drawer>

      {/* 规则配置抽屉 */}
      <RuleConfigDrawer
        open={ruleDrawerOpen}
        linkageId={data.id || null}
        onClose={() => setRuleDrawerOpen(false)}
      />
    </>
  )
}
