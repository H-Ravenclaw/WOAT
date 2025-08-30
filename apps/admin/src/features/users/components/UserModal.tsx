import { useEffect } from 'react'
import { mapOrgTree } from '@shared'
import { Drawer, Form, Input, Select, message, TreeSelect, Button, Space, Radio, Row, Col } from 'antd'
import { useMutation, useQuery } from '@tanstack/react-query'
import type { User, UpdateUserRequest, CreateUserRequest } from '@/types'
import { userService } from '@/services/userService'

const { Option } = Select

interface UserModalProps {
  visible: boolean
  user?: User | null
  onClose: () => void
  onSuccess: () => void
}

// 使用真实服务 userService

export function UserModal({ visible, user, onClose, onSuccess }: UserModalProps) {
  const [form] = Form.useForm()
  const isEdit = !!user

  // Dictionaries for selects
  const { data: orgTree = [], isLoading: loadingOrg } = useQuery({
    queryKey: ['orgTree'],
    queryFn: () => userService.getOrgTree(),
    enabled: visible,
  })
  const { data: roleList = [], isLoading: loadingRoles } = useQuery({
    queryKey: ['roleList'],
    queryFn: () => userService.getRoles(),
    enabled: visible,
  })

  // Create user mutation
  const createMutation = useMutation({
    mutationFn: userService.createUser,
    onSuccess: () => {
      message.success('用户创建成功')
      onSuccess()
      form.resetFields()
    },
    onError: (error: any) => {
      message.error(error.message || '创建失败')
    },
  })

  // Update user mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) =>
      userService.updateUser(id, data),
    onSuccess: () => {
      message.success('用户更新成功')
      onSuccess()
    },
    onError: (error: any) => {
      message.error(error.message || '更新失败')
    },
  })

  useEffect(() => {
    if (isEdit && user && visible) {
      form.setFieldsValue({
        account: user.account,
        nickname: user.name, // 使用 nickname 字段
        phone: user.phone,
        email: user.email,
        orgId: user.orgId,
        roleIds: user.roleId ? [user.roleId] : [], // 转换为数组格式
        status: user.status || 1, // 默认启用状态
        gender: user.gender || 1, // 默认男性
        description: user.description,
      })
    } else if (!isEdit && visible) {
      form.resetFields()
      // 设置默认值
      form.setFieldsValue({
        status: 1, // 默认启用
        gender: 1, // 默认男性
      })
    }
  }, [isEdit, user, visible, form])

  // 阻止内容区域滚动
  useEffect(() => {
    if (visible) {
      const contentRoot = document.getElementById('content-root')
      
      if (contentRoot) {
        // 阻止容器滚动
        contentRoot.style.overflow = 'hidden'
        
        // 阻止鼠标滚轮事件，但允许抽屉内部滚动
        const preventWheel = (e: WheelEvent) => {
          const target = e.target as Element
          const drawerContent = target.closest('.ant-drawer-content')
          const drawerBody = target.closest('.ant-drawer-body')
          
          // 只有当滚动事件不在抽屉内部时才阻止
          if (!drawerContent && !drawerBody) {
            e.preventDefault()
            e.stopPropagation()
          }
        }
        
        contentRoot.addEventListener('wheel', preventWheel, { passive: false })
        
        return () => {
          contentRoot.style.overflow = ''
          contentRoot.removeEventListener('wheel', preventWheel)
        }
      }
    }
  }, [visible])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const formData: CreateUserRequest = {
        account: values.account,
        name: values.nickname, // 使用 nickname 作为 name
        email: values.email,
        phone: values.phone,
        orgId: values.orgId || undefined,
        roleId: values.roleIds && values.roleIds.length > 0 ? values.roleIds[0] : undefined, // 取第一个角色
        roleIds: values.roleIds, // 多选角色
        status: values.status,
        gender: values.gender,
        description: values.description,
      }

      if (isEdit && user) {
        const updateData: UpdateUserRequest = { ...formData, id: user.id }
        await updateMutation.mutateAsync({ id: user.id, data: updateData })
      } else {
        await createMutation.mutateAsync(formData)
      }
    } catch (error) {
      // Error handling is done in mutation callbacks
    }
  }

  const handleCancel = () => {
    form.resetFields()
    onClose()
  }

  return (
    <Drawer
      title={isEdit ? '编辑用户' : '新增用户'}
      placement="left"
      open={visible}
      onClose={handleCancel}
      width={640}
      getContainer={() => document.getElementById('content-root') as HTMLElement}
      rootStyle={{ position: 'absolute', zIndex: 1050 }}
      mask
      maskClosable
      destroyOnClose
      styles={{
        content: { display: 'flex', flexDirection: 'column', height: '100%', maxHeight: '100%' },
        body: { flex: 1, minHeight: 0, overflow: 'auto' },
      }}
      footer={
        <Space style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <Button onClick={handleCancel}>取消</Button>
          <Button type="primary" onClick={handleSubmit} loading={createMutation.isPending || updateMutation.isPending}>
            {isEdit ? '保存' : '创建'}
          </Button>
        </Space>
      }
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          status: 'enabled',
          gender: 'male',
        }}
      >
        {/* 第一行：账号、昵称、手机号 */}
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              label="账号"
              name="account"
              rules={[
                { required: true, message: '请输入账号' },
                { min: 3, max: 20, message: '账号长度为3-20个字符' },
                { pattern: /^[a-zA-Z0-9_]+$/, message: '账号只能包含字母、数字和下划线' },
              ]}
            >
              <Input placeholder="请输入账号" disabled={isEdit} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              label="昵称"
              name="name"
              rules={[{ required: true, message: '请输入昵称' }, { max: 50, message: '昵称不能超过50个字符' }]}
            >
              <Input placeholder="请输入昵称" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="手机号" name="phone" rules={[{ pattern: /^\d{6,20}$/, message: '请输入有效手机号' }]}>
              <Input placeholder="请输入手机号" />
            </Form.Item>
          </Col>
        </Row>

        {/* 第二行：状态、性别 */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="状态" name="status" rules={[{ required: true, message: '请选择状态' }]}>
              <Radio.Group>
                <Radio value="enabled">启用</Radio>
                <Radio value="disabled">禁用</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="性别" name="gender">
              <Radio.Group>
                <Radio value="male">男</Radio>
                <Radio value="female">女</Radio>
                <Radio value="other">其他</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
        </Row>

        {/* 第三行：机构 */}
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item label="机构" name="orgId">
              <TreeSelect
                allowClear
                showSearch
                treeDefaultExpandAll
                loading={loadingOrg}
                placeholder="请选择机构"
                treeData={mapOrgTree(orgTree as any[])}
              />
            </Form.Item>
          </Col>
        </Row>

        {/* 第四行：角色（多选） */}
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item label="角色" name="roleIds" rules={[{ required: true, message: '请选择角色' }]}>
              <Select 
                mode="multiple"
                placeholder="请选择角色" 
                loading={loadingRoles} 
                allowClear 
                showSearch 
                filterOption={(input, option) => ((option?.children ?? '') as string).toLowerCase().includes(input.toLowerCase())}
              >
                {(roleList as any[]).map((r: any) => (
                  <Option key={String(r.id)} value={String(r.id)}>{r.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        {/* 第五行：邮箱 */}
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="邮箱"
              name="email"
              rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}
            >
              <Input placeholder="请输入邮箱" />
            </Form.Item>
          </Col>
        </Row>

        {/* 第六行：用户简介 */}
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item label="用户简介" name="description">
              <Input.TextArea 
                placeholder="请输入用户简介" 
                rows={4}
                maxLength={200}
                showCount
              />
            </Form.Item>
          </Col>
        </Row>

        {/* 密码字段（仅新增时显示） */}
        {!isEdit && (
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少6个字符' }]}>
                <Input.Password placeholder="请输入密码" />
              </Form.Item>
            </Col>
          </Row>
        )}
      </Form>
    </Drawer>
  )
}
