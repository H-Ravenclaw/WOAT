import React, { useState } from 'react'
import { SmartCrudPage, AdminPageWrapper, thirdPartyKeyApi } from '@shared'
import type { BaseEntity, TableColumn, FormFieldConfig, SearchFieldConfig } from '@shared'
import { Drawer, Button, Space, Popconfirm, Divider, message } from 'antd'
import { EyeOutlined, DeleteOutlined, CopyOutlined, PlusOutlined, ReloadOutlined, EditOutlined } from '@ant-design/icons'
import { PermissionButton, PermissionWrapper } from '@/components/PermissionButton'
import './style.scss'

interface ThirdPartyKey extends BaseEntity {
  name: string
  clientId: string
  clientSecret: string
  clientSecretPrev?: string | null
  contactEmail: string
  allowedPaths: string
  allowedIps: string
  rateLimit?: number
  createTime?: string
  expiredTime?: string
  active?: boolean
}

const ApiKeyDetailDrawer: React.FC<{
  visible: boolean
  onClose: () => void
  record: ThirdPartyKey | null
  onDelete: (id: string | number) => void
}> = ({ visible, onClose, record, onDelete }) => {
  if (!record) return null

  const handleCopySecret = async () => {
    if (!record.clientSecret) {
      message.warning('当前记录没有 Client Secret')
      return
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(record.clientSecret)
        message.success('已复制 Client Secret')
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = record.clientSecret
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        message.success('已复制 Client Secret')
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('复制 Client Secret 失败:', error)
      message.error('复制失败，请手动复制')
    }
  }

  return (
    <Drawer
      title={
        <div>
          <span>{`密钥详情 - ${record.name}`}</span>
          <div className="modal-status-indicator"></div>
        </div>
      }
      placement="right"
      width={480}
      onClose={onClose}
      open={visible}
      className="device-detail-drawer api-key-detail-drawer"
    >
      <div className="expanded-row-content">
        <div className="advanced-info">
          <div className="info-item">
            <span className="label">名称：</span>
            <span className="value">{record.name}</span>
          </div>
          <div className="info-item">
            <span className="label">Client ID：</span>
            <span className="value">{record.clientId}</span>
          </div>
          <div className="info-item">
            <span className="label">Client Secret：</span>
            <span className="value">{record.clientSecret}</span>
          </div>
          {record.clientSecretPrev && (
            <div className="info-item">
              <span className="label">旧 Client Secret：</span>
              <span className="value">{record.clientSecretPrev}</span>
            </div>
          )}
          <div className="info-item">
            <span className="label">联系邮箱：</span>
            <span className="value">{record.contactEmail}</span>
          </div>
          <div className="info-item">
            <span className="label">允许路径：</span>
            <span className="value">{record.allowedPaths}</span>
          </div>
          <div className="info-item">
            <span className="label">允许 IP：</span>
            <span className="value">
              {(() => {
                const ips = (record.allowedIps || '')
                  .split(/[\n,;]+/)
                  .map(ip => ip.trim())
                  .filter(Boolean)

                if (ips.length === 0) {
                  return <span className="role-tag">未配置</span>
                }

                return (
                  <Space size={4} wrap>
                    {ips.map(ip => (
                      <span key={ip} className="role-tag">
                        {ip}
                      </span>
                    ))}
                  </Space>
                )
              })()}
            </span>
          </div>
          <div className="info-item">
            <span className="label">限流阈值：</span>
            <span className="value">{record.rateLimit ?? '-'}</span>
          </div>
          <div className="info-item">
            <span className="label">创建时间：</span>
            <span className="value">{record.createTime ?? '-'}</span>
          </div>
          <div className="info-item">
            <span className="label">过期时间：</span>
            <span className="value">{record.expiredTime ?? '-'}</span>
          </div>
          <div className="info-item">
            <span className="label">状态：</span>
            <span className="value">
              <span className={`status-tag ${record.active ? 'enabled' : 'disabled'}`}>
                {record.active ? '启用' : '停用'}
              </span>
            </span>
          </div>
          <div className="info-actions" style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #f0f0f0' }}>
            <Space split={<Divider type="vertical" />}>
              <Button
                type="primary"
                icon={<CopyOutlined />}
                onClick={handleCopySecret}
              >
                复制 Client Secret
              </Button>
              <PermissionWrapper permissions="api-keys:delete">
                <Popconfirm
                  title="确定要删除这个密钥吗？"
                  onConfirm={() => onDelete(record.id)}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                  >
                    删除密钥
                  </Button>
                </Popconfirm>
              </PermissionWrapper>
            </Space>
          </div>
        </div>
      </div>
    </Drawer>
  )
}

const columns: TableColumn<ThirdPartyKey>[] = [
  {
    key: 'name',
    title: '名称',
    dataIndex: 'name',
    width: 160
  },
  {
    key: 'clientId',
    title: 'Client ID',
    dataIndex: 'clientId',
    width: 220
  },
  {
    key: 'allowedIps',
    title: '允许IP',
    dataIndex: 'allowedIps',
    width: 220,
    render: (value: string) => {
      const ips = (value || '')
        .split(/[\n,;]+/)
        .map(ip => ip.trim())
        .filter(Boolean)

      if (ips.length === 0) {
        return <span className="role-tag">未配置</span>
      }

      return (
        <Space size={4} wrap>
          {ips.map(ip => (
            <span key={ip} className="role-tag">
              {ip}
            </span>
          ))}
        </Space>
      )
    }
  },
  {
    key: 'expiredTime',
    title: '过期时间',
    dataIndex: 'expiredTime',
    width: 180
  },
  {
    key: 'active',
    title: '状态',
    dataIndex: 'active',
    width: 80,
    render: (value: boolean) => (
      <span className={`status-tag ${value ? 'enabled' : 'disabled'}`}>
        {value ? '启用' : '停用'}
      </span>
    )
  }
]

const searchFields: SearchFieldConfig[] = [
  {
    name: 'name',
    label: '名称',
    type: 'input'
  }
]

const formFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: '名称',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入名称' }]
  },
  {
    name: 'email',
    label: '联系邮箱',
    type: 'input'
  },
  {
    name: 'paths',
    label: '允许路径',
    type: 'textarea',
    required: true,
    rules: [{ required: true, message: '请输入允许访问路径' }]
  },
  {
    name: 'ips',
    label: '允许IP',
    type: 'textarea',
    required: true,
    rules: [{ required: true, message: '请输入允许访问的IP' }]
  },
  {
    name: 'validDays',
    label: '有效期（天）',
    type: 'number',
    required: true,
    initialValue: 180,
    rules: [{ required: true, message: '请输入有效期天数' }]
  }
]

const ApiKeyListPage: React.FC = () => {
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<ThirdPartyKey | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [createTrigger, setCreateTrigger] = useState(0)

  const handleShowDetail = (record: ThirdPartyKey) => {
    setSelectedRecord(record)
    setDetailVisible(true)
  }

  const handleCloseDetail = () => {
    setDetailVisible(false)
    setSelectedRecord(null)
  }

  const handleDelete = async (id: string | number) => {
    if (!id && id !== 0) return

    try {
      await thirdPartyKeyApi.delete([id])
      message.success('删除密钥成功')
      setDetailVisible(false)
      setSelectedRecord(null)
      setRefreshKey(prev => prev + 1)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('删除密钥失败:', error)
      message.error('删除密钥失败')
    }
  }

  const headerActions = (
    <Space>
      <PermissionButton
        permission="api-keys:add"
        type="primary"
        icon={<PlusOutlined />}
        onClick={() => setCreateTrigger(prev => prev + 1)}
      >
        新增密钥
      </PermissionButton>
      <Button
        icon={<ReloadOutlined />}
        onClick={() => setRefreshKey(prev => prev + 1)}
      >
        刷新
      </Button>
    </Space>
  )

  return (
    <AdminPageWrapper
      title="密钥管理"
      description="管理第三方访问密钥"
      headerActions={headerActions}
    >
      <div className="api-keys-page">
        <SmartCrudPage<ThirdPartyKey>
          key={refreshKey}
          title="密钥管理"
          endpoint="/third-party"
          columns={columns}
          searchFields={searchFields}
          formFields={formFields}
          api={{
            list: '/third-party/view',
            create: '/third-party/create',
            update: '/third-party/update',
            delete: '/third-party/del'
          }}
          permissions={{
            create: true,
            read: true,
            update: true,
            delete: false
          }}
          triggerCreate={createTrigger}
          toolbar={false}
          customActionRender={(record, { onEdit }) => (
            <Space size="small">
              <PermissionButton
                permission="api-keys:edit"
                type="link"
                size="small"
                icon={<EditOutlined />}
                onClick={() => onEdit(record)}
              >
                编辑
              </PermissionButton>
              <Button
                type="link"
                size="small"
                icon={<EyeOutlined />}
                onClick={() => handleShowDetail(record)}
              >
                详情
              </Button>
            </Space>
          )}
        />
        <ApiKeyDetailDrawer
          visible={detailVisible}
          onClose={handleCloseDetail}
          record={selectedRecord}
          onDelete={handleDelete}
        />
      </div>
    </AdminPageWrapper>
  )
}

export default ApiKeyListPage
