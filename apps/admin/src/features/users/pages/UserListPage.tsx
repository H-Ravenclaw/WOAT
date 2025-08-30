import { useState, useEffect } from 'react'
import { mapOrgTree } from '@shared'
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
  Popover,
  Checkbox,
  message,
  Typography,
  Divider,
  Tooltip,
} from 'antd'
import type { RadioChangeEvent } from 'antd'
import { Radio } from 'antd'
import { TreeSelect } from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  ReloadOutlined,
  SettingOutlined,
  UserOutlined,
  EllipsisOutlined,
  ApartmentOutlined,
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { User } from '@/types'
import { userService } from '@/services/userService'
import { UserModal } from '../components/UserModal'
import styles from './UserListPage.module.scss'

const { Search } = Input

// 使用真实服务 userService

export default function UserListPage() {
  const FadeSlideIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [mounted, setMounted] = useState(false)
    useEffect(() => {
      const id = requestAnimationFrame(() => setMounted(true))
      return () => cancelAnimationFrame(id)
    }, [])
    return (
      <div
        style={{
          transition: 'opacity 200ms ease, transform 200ms ease',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(-6px)'
        }}
      >
        {children}
      </div>
    )
  }
  const [searchText, setSearchText] = useState('') // 账号(account)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [phoneText, setPhoneText] = useState('')
  const [orgId, setOrgId] = useState<string>('')
  const [postId, setPostId] = useState<string>('')
  const [roleId, setRoleId] = useState<string>('')
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 })
  const [modalVisible, setModalVisible] = useState(false)
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [colVisible, setColVisible] = useState({
    phone: true,
    role: true,
    status: true,
    postName: true,
    orgName: true,
  })

  // Fetch filter dictionaries
  const { data: orgTree = [], isLoading: loadingOrg } = useQuery({
    queryKey: ['orgTree'],
    queryFn: () => userService.getOrgTree(),
  })
  const { data: postList = [], isLoading: loadingPosts } = useQuery({
    queryKey: ['postList'],
    queryFn: () => userService.getPosts({ size: 100, current: 1 }),
  })
  const { data: roleList = [], isLoading: loadingRoles } = useQuery({
    queryKey: ['roleList'],
    queryFn: () => userService.getRoles(),
  })
  
  const queryClient = useQueryClient()

  // Fetch users
  const { data, isLoading } = useQuery({
    queryKey: ['users', { 
      ...pagination, 
      username: searchText, 
      status: statusFilter,
      phone: phoneText,
      orgId,
      postId,
      roleId,
    }],
    queryFn: () => userService.getUsers({
      ...pagination,
      username: searchText || undefined,
      status: statusFilter || undefined,
      phone: phoneText || undefined,
      orgId: orgId || undefined,
      postId: postId || undefined,
      roleId: roleId || undefined,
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

  const getStatusColor = (status: any) => {
    const s = String(status).toLowerCase()
    switch (s) {
      case 'enabled':
        return 'success'
      case 'disabled':
        return 'default'
      default:
        return 'default'
    }
  }

  const getStatusText = (status: any) => {
    const s = String(status).toLowerCase()
    switch (s) {
      case 'enabled':
        return '启用'
      case 'disabled':
        return '禁用'
      default:
        return String(status)
    }
  }

  const baseColumns = [
    {
      title: '用户',
      key: 'user',
      width: 200,
      render: (_: any, record: any) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.account || '-'}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.name || '-'}</div>
            <div style={{ fontSize: '12px', color: '#999' }}>{record.phone || '-'}</div>
          </div>
        </Space>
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
      title: '角色',
      dataIndex: 'roleName',
      key: 'role',
      width: 120,
      render: (_: any, record: any) => {
        const roleName = record?.name || '-'
        return <Tag color="blue">{roleName}</Tag>
      },
    },
    {
      title: '岗位',
      dataIndex: 'postName',
      key: 'postName',
      width: 140,
      render: (_: any, record: any) => record.postName || record.post?.name || '-',
    },
    {
      title: '机构',
      dataIndex: 'orgName',
      key: 'orgName',
      width: 160,
      render: (_: any, record: any) => record.orgName || record.org?.name || '-',
    },
    {
      title: '公司',
      dataIndex: 'companyName',
      key: 'companyName',
      width: 180,
      render: (_: any, record: any) => record.companyName || record.tenantName || record.company?.name || '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            style={{ fontSize: 12, letterSpacing: 1 }}
            onClick={() => handleEdit(record)}
          >修改</Button>
          <Tooltip title="更多信息">
            <Button
              type="primary"
              color="primary"
              variant="filled"
              size="small"
              shape="circle"
              onClick={() => handleToggleExpand(record.id)}
              icon={<EllipsisOutlined style={{ fontSize: 16 }} />}
              style={{ marginLeft: 10 }}
              aria-label="更多信息"
            />
          </Tooltip>
        </Space>
      ),
    },
  ]

  const displayedColumns = baseColumns.filter((col: any) => {
    const key = (col.key || col.dataIndex) as string
    if (key === 'user' || key === 'action') return true
    if (Object.prototype.hasOwnProperty.call(colVisible, key)) {
      return (colVisible as any)[key]
    }
    return true
  })

  const handleSearch = (value: string) => {
    setSearchText(value)
    setPagination({ ...pagination, page: 1 })
  }

  const handleStatusFilter = (value: string | RadioChangeEvent) => {
    const v = (value as any)?.target?.value ?? value
    setStatusFilter(v as string)
    setPagination({ ...pagination, page: 1 })
  }

  const handlePhoneSearch = (value: string) => {
    setPhoneText(value)
    setPagination({ ...pagination, page: 1 })
  }

  const handleOrgChange = (value: string) => {
    setOrgId(value || '')
    setPagination({ ...pagination, page: 1 })
  }

  const handlePostChange = (value: string) => {
    setPostId(value || '')
    setPagination({ ...pagination, page: 1 })
  }

  const handleRoleChange = (value: string) => {
    setRoleId(value || '')
    setPagination({ ...pagination, page: 1 })
  }

  const handleResetFilters = () => {
    setSearchText('')
    setStatusFilter('')
    setPhoneText('')
    setOrgId('')
    setPostId('')
    setRoleId('')
    setPagination({ page: 1, pageSize: 10 })
  }

  const handleTableChange = (paginationConfig: any) => {
    setPagination({
      page: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    })
  }

  const handleToggleExpand = (id: React.Key) => {
    setExpandedRowKeys((prev) =>
      prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]
    )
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

  const handleAssignOrg = (user: User) => {
    // TODO: 打开分配机构的弹窗/抽屉。在此先占位提示。
    message.info(`分配机构：${user.account || user.name || user.id}`)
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
      <div className={styles.contentHost}>
        <Card>
          <div className={styles.filters}>
            {/* 筛选区 */}
            <div className={styles.filterBar}>
              <Space direction="vertical" size="small">
                <Space size="middle" wrap>
                  <Search
                    placeholder="搜索账号"
                    allowClear
                    style={{ width: 240 }}
                    onSearch={handleSearch}
                  />
                  <Search
                    placeholder="搜索手机号"
                    allowClear
                    style={{ width: 240 }}
                    onSearch={handlePhoneSearch}
                  />
                </Space>
                <Space size="middle" wrap>
                  <Select
                    allowClear
                    showSearch
                    style={{ width: 240 }}
                    placeholder="筛选角色"
                    value={roleId || undefined}
                    onChange={handleRoleChange}
                    loading={loadingRoles}
                    filterOption={(input, option) => ((option?.label ?? '') as string).toLowerCase().includes(input.toLowerCase())}
                    options={(roleList as any[]).map((r: any) => ({ label: r.name, value: String(r.id) }))}
                  />
                  <TreeSelect
                    allowClear
                    showSearch
                    style={{ width: 240 }}
                    styles={{ popup: { root: { maxHeight: 400, overflow: 'auto' } } }}
                    placeholder="筛选机构"
                    treeDefaultExpandAll
                    value={orgId || undefined}
                    onChange={handleOrgChange}
                    loading={loadingOrg}
                    treeData={mapOrgTree(orgTree as any[])}
                  />
                  <Select
                    allowClear
                    showSearch
                    style={{ width: 240 }}
                    placeholder="筛选岗位"
                    value={postId || undefined}
                    onChange={handlePostChange}
                    loading={loadingPosts}
                    filterOption={(input, option) => ((option?.label ?? '') as string).toLowerCase().includes(input.toLowerCase())}
                    options={(postList as any[]).map((p: any) => ({ label: p.name, value: String(p.id) }))}
                  />
                  {/* 状态筛选置于筛选区最后 */}
                  <span className={styles.filterLabel}>用户状态：</span>
                  <Radio.Group
                    value={statusFilter}
                    onChange={handleStatusFilter}
                    optionType="button"
                    buttonStyle="solid"
                  >
                    <Radio.Button value="">全部</Radio.Button>
                    <Radio.Button value="enabled">启用</Radio.Button>
                    <Radio.Button value="disabled">禁用</Radio.Button>
                  </Radio.Group>
                  <Button className={styles.resetBtn} color="danger" variant="text" icon={<ReloadOutlined />} onClick={handleResetFilters} style={{ display: "inline-block" }}>
                    重置筛选
                  </Button>
                </Space>
              </Space>
            </div>
            <Divider style={{ margin: '12px 0' }} />
            {/* 操作区：新增用户 + 列设置 */}
            <div className={styles.actionBar}>
              <Space size="middle" wrap>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                  新增用户
                </Button>
                <Popover
                  trigger="click"
                  placement="bottomLeft"
                  content={
                    <Checkbox.Group
                      value={Object.entries(colVisible).filter(([_, v]) => v).map(([k]) => k)}
                      onChange={(checked: any) => {
                        const next = { ...colVisible } as any
                        Object.keys(next).forEach((k) => { next[k] = checked.includes(k) })
                        setColVisible(next)
                      }}
                    >
                      <Space direction="vertical">
                        <Checkbox value="status">状态</Checkbox>
                        <Checkbox value="role">角色</Checkbox>
                        <Checkbox value="postName">岗位</Checkbox>
                        <Checkbox value="orgName">部门</Checkbox>
                      </Space>
                    </Checkbox.Group>
                  }
                >
                  <Button color="cyan" variant='text' icon={<SettingOutlined />}>列设置</Button>
                </Popover>
              </Space>
            </div>
          </div>

          <Table
            columns={displayedColumns}
            dataSource={data?.items || []}
            loading={isLoading}
            rowKey="id"
            expandable={{
              expandedRowKeys,
              onExpandedRowsChange: (keys) => setExpandedRowKeys([...(keys as React.Key[])]),
              expandIcon: () => null,
              expandedRowRender: (record: any) => (
                <FadeSlideIn>
                  <div style={{ 
                    padding: '20px 24px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '12px',
                    margin: '12px 0',
                    border: '1px solid #e9ecef'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      gap: 32, 
                      alignItems: 'flex-start', 
                      justifyContent: 'space-between', 
                      flexWrap: 'wrap' 
                    }}>
                      <div style={{ flex: '1 1 480px', minWidth: 320 }}>
                        {/* 信息卡片 - 同一行显示 */}
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          <div style={{ 
                            flex: '1 1 180px',
                            padding: '12px 16px',
                            backgroundColor: '#fff',
                            borderRadius: '8px',
                            border: '1px solid #e1e5e9',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                          }}>
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#6c757d', 
                              marginBottom: '4px',
                              fontWeight: 500,
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px'
                            }}>
                              邮箱地址
                            </div>
                            <Typography.Text 
                              copyable 
                              style={{ 
                                fontSize: '14px', 
                                color: '#495057',
                                fontWeight: 500
                              }}
                            >
                              {record.email || '未设置'}
                            </Typography.Text>
                          </div>
                          
                          <div style={{ 
                            flex: '1 1 180px',
                            padding: '12px 16px',
                            backgroundColor: '#fff',
                            borderRadius: '8px',
                            border: '1px solid #e1e5e9',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                          }}>
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#6c757d', 
                              marginBottom: '4px',
                              fontWeight: 500,
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px'
                            }}>
                              创建时间
                            </div>
                            <div style={{ 
                              fontSize: '14px', 
                              color: '#495057',
                              fontWeight: 500
                            }}>
                              {record.createdAt ? new Date(record.createdAt).toLocaleString() : '未知'}
                            </div>
                          </div>
                          
                          <div style={{ 
                            flex: '1 1 180px',
                            padding: '12px 16px',
                            backgroundColor: '#fff',
                            borderRadius: '8px',
                            border: '1px solid #e1e5e9',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                          }}>
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#6c757d', 
                              marginBottom: '4px',
                              fontWeight: 500,
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px'
                            }}>
                              最后登录
                            </div>
                            <div style={{ 
                              fontSize: '14px', 
                              color: '#495057',
                              fontWeight: 500
                            }}>
                              {record.lastLoginAt ? new Date(record.lastLoginAt).toLocaleString() : '从未登录'}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* 操作区域 */}
                      <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: 8,
                        minWidth: 100
                      }}>
                        <Tooltip title="分配机构">
                          <Button
                            size="small"
                            type="primary"
                            icon={<ApartmentOutlined />}
                            onClick={() => handleAssignOrg(record as User)}
                            style={{ 
                              minWidth: '80px',
                              height: '28px',
                              borderRadius: '6px',
                              fontSize: '12px'
                            }}
                          >
                            分配机构
                          </Button>
                        </Tooltip>
                        <Tooltip title="删除用户">
                          <Popconfirm
                            title="确定要删除这个用户吗？"
                            onConfirm={() => handleDelete(record.id)}
                            okText="确定"
                            cancelText="取消"
                          >
                            <Button
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                              loading={deleteMutation.isPending}
                              style={{ 
                                minWidth: '80px',
                                height: '28px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                marginTop: '4px'
                              }}
                            >
                              删除用户
                            </Button>
                          </Popconfirm>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                </FadeSlideIn>
              ),
            }}
            pagination={{
              current: pagination.page,
              pageSize: pagination.pageSize,
              total: data?.total || 0,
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
    </div>
  )
}
