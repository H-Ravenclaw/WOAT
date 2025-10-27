/**
 * 分配用户弹窗组件
 */

import React, { useState, useEffect } from 'react'
import { Modal, Table, Input, Descriptions, Tag, Divider } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { userApi } from '@shared'
import type { Product } from '../types'

interface AssignUserModalProps {
  visible: boolean
  product: Product | null
  onOk: (userId: string | number, userAccount: string) => void
  onCancel: () => void
}

export const AssignUserModal: React.FC<AssignUserModalProps> = ({
  visible,
  product,
  onOk,
  onCancel
}) => {
  const [userList, setUserList] = useState<any[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [userTotal, setUserTotal] = useState(0)
  const [userPage, setUserPage] = useState(1)
  const [userPageSize, setUserPageSize] = useState(10)
  const [userSearchText, setUserSearchText] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string | number | null>(null)

  // 加载用户列表
  const loadUserList = async (page = 1, size = 10, searchText = '') => {
    try {
      setLoadingUsers(true)
      const params: any = { current: page, size }
      
      if (searchText) {
        params.name = searchText  // 搜索昵称
      }
      
      const response = await userApi.list(params)
      if (response.success && response.data) {
        const users = response.data.records || []
        setUserList(users)
        setUserTotal(response.data.total || 0)
      }
    } catch (error) {
      console.error('加载用户列表失败:', error)
    } finally {
      setLoadingUsers(false)
    }
  }

  // 打开弹窗时加载数据
  useEffect(() => {
    if (visible) {
      setSelectedUserId(product?.createBy || null)
      setUserPage(1)
      setUserSearchText('')
      loadUserList(1, userPageSize, '')
    }
  }, [visible, product])

  // 用户搜索
  const handleUserSearch = (value: string) => {
    setUserSearchText(value)
    setUserPage(1)
    loadUserList(1, userPageSize, value)
  }

  // 用户分页变化
  const handleUserPageChange = (page: number, size: number) => {
    setUserPage(page)
    setUserPageSize(size)
    loadUserList(page, size, userSearchText)
  }

  // 提交分配
  const handleSubmit = () => {
    if (selectedUserId) {
      const selectedUser = userList.find(user => user.id === selectedUserId)
      if (selectedUser) {
        onOk(selectedUser.id, selectedUser.account)
      }
    }
  }

  return (
    <Modal
      title="分配所属用户"
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      width={800}
      zIndex={1001}
    >
      <div style={{ padding: '10px 0' }}>
        <Descriptions column={2} size="small" style={{ marginBottom: '20px' }}>
          <Descriptions.Item label="产品名称" span={1}>
            <strong>{product?.name}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="产品代码" span={1}>
            {product?.code}
          </Descriptions.Item>
          <Descriptions.Item label="当前所属用户" span={2}>
            {product?.userName ? (
              <Tag color="blue">{product.userName}</Tag>
            ) : (
              <span style={{ color: '#999' }}>未分配</span>
            )}
          </Descriptions.Item>
        </Descriptions>
        
        <Divider style={{ margin: '16px 0' }} />
        
        {/* 搜索框 */}
        <div style={{ marginBottom: '16px' }}>
          <Input.Search
            placeholder="搜索用户昵称"
            allowClear
            onSearch={handleUserSearch}
            style={{ width: '100%' }}
            enterButton
          />
        </div>
        
        {/* 用户表格 */}
        <Table
          rowKey="id"
          size="small"
          loading={loadingUsers}
          dataSource={userList}
          rowSelection={{
            type: 'radio',
            selectedRowKeys: selectedUserId ? [selectedUserId] : [],
            onChange: (selectedKeys) => {
              setSelectedUserId(selectedKeys[0] as string | number)
            }
          }}
          columns={[
            {
              title: '账号',
              dataIndex: 'account',
              key: 'account',
              width: 150
            },
            {
              title: '昵称',
              dataIndex: 'name',
              key: 'name',
              width: 150,
              render: (text) => text || '-'
            },
            {
              title: '手机号',
              dataIndex: 'phone',
              key: 'phone',
              width: 130,
              render: (text) => text || '-'
            },
            {
              title: '邮箱',
              dataIndex: 'email',
              key: 'email',
              ellipsis: true,
              render: (text) => text || '-'
            }
          ]}
          pagination={{
            current: userPage,
            pageSize: userPageSize,
            total: userTotal,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个用户`,
            onChange: handleUserPageChange,
            onShowSizeChange: handleUserPageChange
          }}
          scroll={{ y: 300 }}
        />
        
        <div style={{ 
          marginTop: '16px',
          padding: '12px', 
          background: '#f0f5ff', 
          borderRadius: '4px',
          fontSize: '12px',
          color: '#666'
        }}>
          <UserOutlined style={{ marginRight: '6px', color: '#1890ff' }} />
          请在表格中选择一个用户作为此产品所属用户
        </div>
      </div>
    </Modal>
  )
}
