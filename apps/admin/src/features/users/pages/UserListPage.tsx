import { useState } from 'react'
import { Space, Avatar, Tag, Button, Tooltip, message, Modal } from 'antd'
import { 
  UserOutlined, 
  EditOutlined,
  EllipsisOutlined,
  TeamOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  DataTable, 
  FormModal,
  UserFieldConfigs,
  LinkViewProvider,
  useLinkView,
  mapOrgTree 
} from '@shared'
import type { User } from '@/types'
import { userService } from '@/services/userService'
import type { TableColumnConfig, FilterConfig } from '@shared'

// 页面内容组件
function UserListContent() {
  const [modalVisible, setModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])

  const linkView = useLinkView()
  const queryClient = useQueryClient()

  // 从 Context 获取当前搜索条件
  const searchParams = linkView.getSearch()
  const pagination = { page: searchParams.page || 1, pageSize: searchParams.pageSize || 10 }

  // 获取字典数据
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

  // 获取用户数据
  const { data, isLoading } = useQuery({
    queryKey: ['users', searchParams],
    queryFn: () => userService.getUsers({
      ...pagination,
      username: searchParams.account || undefined,
      status: searchParams.status || undefined,
      phone: searchParams.phone || undefined,
      orgId: searchParams.orgId || undefined,
      postId: searchParams.postId || undefined,
      roleId: searchParams.roleId || undefined,
    }),
    // 避免请求期间清空表格导致抖动
    placeholderData: (prev) => prev,
    staleTime: 0,
    gcTime: 5 * 60 * 1000,
  })

  // 删除用户
  const deleteMutation = useMutation({
    mutationFn: userService.deleteUser,
    onSuccess: () => {
      message.success('用户删除成功')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      linkView.reload('users')
    },
    onError: (error: any) => {
      message.error(error.message || '删除失败')
    },
  })

  const handleDeleteUser = (user: User) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除用户 "${user.name}" 吗？此操作不可恢复。`,
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        deleteMutation.mutate(user.id)
      },
    })
  }

  const getStatusColor = (status: any) => {
    const s = String(status).toLowerCase()
    switch (s) {
      case 'enabled': return 'success'
      case 'disabled': return 'default'
      default: return 'default'
    }
  }

  const getStatusText = (status: any) => {
    const s = String(status).toLowerCase()
    switch (s) {
      case 'enabled': return '启用'
      case 'disabled': return '禁用'
      default: return String(status)
    }
  }

  // 展开/收起：简单切换
  const handleToggleExpand = (id: React.Key) => {
    setExpandedRowKeys((prev) => prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id])
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    // 使用 Context 打开弹窗
    linkView.openModal({ user })
    setModalVisible(true)
  }


  const handleAdd = () => {
    setEditingUser(null)
    setModalVisible(true)
  }

  const handleModalClose = () => {
    setModalVisible(false)
    setEditingUser(null)
  }

  const handleModalSuccess = () => {
    setModalVisible(false)
    setEditingUser(null)
    // Context 会自动触发重新加载
  }

  const handleFilterChange = (newFilters: Record<string, any>) => {
    // 更新分页到第一页并保留每页数量
    const current = linkView.getSearch()
    const next = { ...newFilters, page: 1, pageSize: current.pageSize || 10 }
    // 使用替换模式，确保被清除的筛选键从 search 中移除
    linkView.setSearch(next, { replace: true })
  }

  const handlePaginationChange = (page: number, pageSize: number) => {
    linkView.setSearch({ ...searchParams, page, pageSize })
  }

  // 处理批量操作
  const handleBatchDelete = () => {
    const selection = linkView.getSelection<User>()
    if (selection.keys.length === 0) {
      message.warning('请选择要删除的用户')
      return
    }
    
    // 批量删除逻辑
    Promise.all(
      selection.keys.map(id => userService.deleteUser(String(id)))
    ).then(() => {
      message.success(`成功删除 ${selection.keys.length} 个用户`)
      linkView.reload('users')
      linkView.setSelection({ keys: [], rows: [] })
    }).catch(() => {
      message.error('批量删除失败')
    })
  }

  // 表格列配置
  const columns: TableColumnConfig<User>[] = [
    {
      key: 'user',
      title: '用户',
      width: 200,
      render: (_, record) => (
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
      key: 'status',
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      key: 'role',
      title: '角色',
      dataIndex: 'roleName',
      width: 120,
      render: (_, record) => {
        const roleName = record?.name || '-'
        return <Tag color="blue">{roleName}</Tag>
      },
    },
    {
      key: 'postName',
      title: '岗位',
      dataIndex: 'postName',
      width: 140,
      render: (_, record) => record.postName || record.post?.name || '-',
    },
    {
      key: 'orgName',
      title: '机构',
      dataIndex: 'orgName',
      width: 160,
      render: (_, record) => record.orgName || record.org?.name || '-',
    },
    {
      key: 'action',
      title: '操作',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            修改
          </Button>
          <Tooltip title="更多信息">
            <Button
              type="primary"
              size="small"
              shape="circle"
              onClick={() => handleToggleExpand(record.id)}
              icon={<EllipsisOutlined />}
            />
          </Tooltip>
        </Space>
      ),
    },
  ]

  // 筛选配置
  const filterConfig: FilterConfig = {
    searchFields: ['account', 'phone'],
    statusOptions: [
      { label: '启用', value: 'enabled' },
      { label: '禁用', value: 'disabled' },
    ],
    customFilters: [
      {
        key: 'roleId',
        label: '角色',
        type: 'select',
        placeholder: '筛选角色',
        options: (roleList as any[]).map((r: any) => ({ 
          label: r.name, 
          value: String(r.id) 
        })),
      },
      {
        key: 'orgId',
        label: '机构',
        type: 'treeSelect',
        placeholder: '筛选机构',
        treeData: mapOrgTree(orgTree as any[]),
      },
      {
        key: 'postId',
        label: '岗位',
        type: 'select',
        placeholder: '筛选岗位',
        options: (postList as any[]).map((p: any) => ({ 
          label: p.name, 
          value: String(p.id) 
        })),
      },
    ],
  }

  // 表格配置
  const tableConfig = {
    columns,
    rowKey: 'id',
    expandable: {
      expandedRowKeys,
      onExpandedRowsChange: (keys: React.Key[]) => setExpandedRowKeys([...keys]),
      expandIcon: () => null,
      expandedRowRender: (record: User) => (
        <div style={{ 
          backgroundColor: '#f8f9fa',
          borderRadius: '12px',
        }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ 
              flex: '1 1 180px',
              padding: '12px 16px',
              backgroundColor: '#fff',
              borderRadius: '8px',
              border: '1px solid #e1e5e9'
            }}>
              <div style={{ fontSize: '12px', color: '#6c757d', marginBottom: '4px' }}>
                邮箱地址
              </div>
              <div style={{ fontSize: '14px', color: '#495057' }}>
                {record.email || '未设置'}
              </div>
            </div>
            <div style={{ 
              flex: '1 1 180px',
              padding: '12px 16px',
              backgroundColor: '#fff',
              borderRadius: '8px',
              border: '1px solid #e1e5e9'
            }}>
              <div style={{ fontSize: '12px', color: '#6c757d', marginBottom: '4px' }}>
                最后登陆
              </div>
              <div style={{ fontSize: '14px', color: '#495057' }}>
                {record.lastLoginTime ? new Date(record.lastLoginTime).toLocaleString() : '从未登陆'}
              </div>
            </div>
            <div style={{ 
              flex: '1 1 180px',
              padding: '12px 16px',
              backgroundColor: '#fff',
              borderRadius: '8px',
              border: '1px solid #e1e5e9'
            }}>
              <div style={{ fontSize: '12px', color: '#6c757d', marginBottom: '4px' }}>
                创建时间
              </div>
              <div style={{ fontSize: '14px', color: '#495057' }}>
                {record.createdAt ? new Date(record.createdAt).toLocaleString() : '未知'}
              </div>
            </div>
            <div style={{ 
              flex: '0 0 180px',
              padding: '4px 0',
              backgroundColor: 'transparent',
              borderRadius: 0,
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8
            }}>
              <Button 
                type="primary"
                size="small"
                icon={<TeamOutlined />}
                onClick={() => {
                  message.info('分配机构：功能待实现')
                }}
              >
                分配机构
              </Button>
              <Button 
                danger 
                size="small"
                icon={<DeleteOutlined />}
                loading={deleteMutation.isPending}
                onClick={() => handleDeleteUser(record)}
              >
                删除用户
              </Button>
            </div>
          </div>
        </div>
      ),
    },
    pagination: {
      current: pagination.page,
      pageSize: pagination.pageSize,
    },
    scroll: { x: 1200 },
  }

  // 获取用户字段配置
  const getUserFields = () => {
    const isEdit = !!editingUser
    const fields = [
      UserFieldConfigs.account(),
      UserFieldConfigs.name(),
      UserFieldConfigs.phone(),
      UserFieldConfigs.status(),
      UserFieldConfigs.gender(),
      UserFieldConfigs.orgId(mapOrgTree(orgTree as any[]), loadingOrg),
      UserFieldConfigs.roleIds(roleList as any[], loadingRoles),
      UserFieldConfigs.email(),
      UserFieldConfigs.description(),
    ]

    if (!isEdit) {
      fields.push(UserFieldConfigs.password())
    }

    return fields
  }

  // 数据转换函数
  const transformSubmitData = (formData: any, isEdit: boolean) => ({
    account: formData.account,
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    orgId: formData.orgId || undefined,
    roleId: formData.roleIds && formData.roleIds.length > 0 ? formData.roleIds[0] : undefined,
    roleIds: formData.roleIds,
    status: formData.status,
    gender: formData.gender,
    description: formData.description,
    ...(isEdit ? {} : { password: formData.password }),
  })

  const transformInitialData = (userData: User) => ({
    account: userData.account,
    name: userData.name,
    phone: userData.phone,
    email: userData.email,
    orgId: userData.orgId,
    roleIds: userData.roleId ? [userData.roleId] : [],
    status: userData.status || 'enabled',
    gender: userData.gender || 'male',
    description: userData.description,
  })

  // 批量操作按钮
  const selection = linkView.getSelection<User>()
  const batchActions = selection.keys.length > 0 ? (
    <Space>
      <Button danger onClick={handleBatchDelete}>
        批量删除 ({selection.keys.length})
      </Button>
    </Space>
  ) : null

  return (
    <>
      {batchActions && (
        <div style={{ marginBottom: 16, padding: 16, background: '#f0f2f5', borderRadius: 8 }}>
          {batchActions}
        </div>
      )}

      <DataTable
        tableConfig={tableConfig}
        filterConfig={filterConfig}
        data={data?.items || []}
        total={data?.total || 0}
        loading={isLoading}
        addButtonText="新增用户"
        onAdd={handleAdd}
        onFilterChange={handleFilterChange}
        onPaginationChange={handlePaginationChange}
        enableSelection
        filterLoading={{
          roleId: loadingRoles,
          orgId: loadingOrg,
          postId: loadingPosts,
        }}
      />

      <FormModal
        visible={modalVisible}
        title={editingUser ? '编辑用户' : '新增用户'}
        data={editingUser}
        fields={getUserFields()}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        onCreate={(data: any) => userService.createUser(data)}
        onUpdate={(id: any, data: any) => userService.updateUser(id, data)}
        transformSubmitData={transformSubmitData}
        transformInitialData={transformInitialData}
        reloadTag="users"
        getContainer={() => document.getElementById('content-root') as HTMLElement}
      />
    </>
  )
}

// 主组件，提供 Context
export default function UserListPageWithContext() {
  return (
    <LinkViewProvider initialSearch={{ page: 1, pageSize: 10 }}>
      <UserListContent />
    </LinkViewProvider>
  )
}
