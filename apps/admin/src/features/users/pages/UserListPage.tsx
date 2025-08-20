import { useState } from 'react'
import { 
  Table, 
  Card, 
  Button, 
  Input, 
  Select, 
  Space, 
  Tag, 
  Avatar,
  Popconfirm,
  message 
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  ReloadOutlined,
  UserOutlined 
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { User, UserRole, UserStatus } from '@/types'
import { UserModal } from '../components/UserModal'
import styles from './UserListPage.module.scss'

const { Search } = Input
const { Option } = Select

// Mock user service - replace with actual service
const userService = {
  getUsers: async (_params: any) => {
    // Mock implementation
    return {
      data: {
        items: [
          {
            id: '1',
            username: 'admin',
            email: 'admin@example.com',
            name: '管理员',
            role: 'admin',
            status: 'active',
            createdAt: '2024-01-01T00:00:00Z',
            lastLoginAt: '2024-01-15T10:30:00Z',
          },
          {
            id: '2',
            username: 'user1',
            email: 'user1@example.com',
            name: '普通用户',
            role: 'user',
            status: 'active',
            createdAt: '2024-01-02T00:00:00Z',
            lastLoginAt: '2024-01-14T15:20:00Z',
          },
        ],
        total: 2,
      },
    }
  },
  deleteUser: async (_id: string) => {
    // Mock implementation
    return { success: true }
  },
}

export default function UserListPage() {
  const [searchText, setSearchText] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 })
  const [modalVisible, setModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  
  const queryClient = useQueryClient()

  // Fetch users
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['users', { 
      ...pagination, 
      username: searchText, 
      role: roleFilter, 
      status: statusFilter 
    }],
    queryFn: () => userService.getUsers({
      ...pagination,
      username: searchText || undefined,
      role: roleFilter || undefined,
      status: statusFilter || undefined,
    }),
  })

  // Delete user mutation
  const deleteMutation = useMutation({
    mutationFn: userService.deleteUser,
    onSuccess: () => {
      message.success('用户删除成功')
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (error: any) => {
      message.error(error.message || '删除失败')
    },
  })

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'red'
      case 'manager': return 'orange'
      case 'user': return 'blue'
      default: return 'default'
    }
  }

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin': return '管理员'
      case 'manager': return '管理者'
      case 'user': return '普通用户'
      default: return role
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success'
      case 'inactive': return 'default'
      case 'banned': return 'error'
      default: return 'default'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return '活跃'
      case 'inactive': return '非活跃'
      case 'banned': return '已禁用'
      default: return status
    }
  }

  const columns = [
    {
      title: '用户',
      key: 'user',
      width: 200,
      render: (_: any, record: User) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div>{record.name}</div>
            <div style={{ fontSize: '12px', color: '#999' }}>
              @{record.username}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      width: 200,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role: string) => (
        <Tag color={getRoleColor(role)}>
          {getRoleText(role)}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: '最后登录',
      dataIndex: 'lastLoginAt',
      key: 'lastLoginAt',
      width: 180,
      render: (date: string) => date ? new Date(date).toLocaleString() : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个用户吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              loading={deleteMutation.isPending}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const handleSearch = (value: string) => {
    setSearchText(value)
    setPagination({ ...pagination, page: 1 })
  }

  const handleRoleFilter = (value: string) => {
    setRoleFilter(value)
    setPagination({ ...pagination, page: 1 })
  }

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value)
    setPagination({ ...pagination, page: 1 })
  }

  const handleTableChange = (paginationConfig: any) => {
    setPagination({
      page: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    })
  }

  const handleAdd = () => {
    setEditingUser(null)
    setModalVisible(true)
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setModalVisible(true)
  }

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id)
  }

  const handleModalClose = () => {
    setModalVisible(false)
    setEditingUser(null)
  }

  const handleModalSuccess = () => {
    setModalVisible(false)
    setEditingUser(null)
    queryClient.invalidateQueries({ queryKey: ['users'] })
  }

  return (
    <div className={styles.userList}>
      <Card>
        <div className={styles.header}>
          <h1>用户管理</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增用户
          </Button>
        </div>

        <div className={styles.filters}>
          <Space size="middle">
            <Search
              placeholder="搜索用户名"
              allowClear
              style={{ width: 200 }}
              onSearch={handleSearch}
            />
            <Select
              placeholder="用户角色"
              allowClear
              style={{ width: 120 }}
              onChange={handleRoleFilter}
            >
              <Option value="admin">管理员</Option>
              <Option value="manager">管理者</Option>
              <Option value="user">普通用户</Option>
            </Select>
            <Select
              placeholder="用户状态"
              allowClear
              style={{ width: 120 }}
              onChange={handleStatusFilter}
            >
              <Option value="active">活跃</Option>
              <Option value="inactive">非活跃</Option>
              <Option value="banned">已禁用</Option>
            </Select>
            <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
              刷新
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={(data?.data?.items || []).map((u) => ({
            ...u,
            role: u.role as UserRole,
            status: u.status as UserStatus,
            createdAt: new Date(u.createdAt),
            updatedAt: new Date(u.lastLoginAt || u.createdAt),
          }))}
          loading={isLoading}
          rowKey="id"
          pagination={{
            current: pagination.page,
            pageSize: pagination.pageSize,
            total: data?.data?.total || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
        />
      </Card>

      <UserModal
        visible={modalVisible}
        user={editingUser}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
      />
    </div>
  )
}
