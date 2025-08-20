import { useEffect } from 'react'
import { Modal, Form, Input, Select, message } from 'antd'
import { useMutation } from '@tanstack/react-query'
import { User, CreateUserRequest, UpdateUserRequest } from '@/types'

const { Option } = Select

interface UserModalProps {
  visible: boolean
  user?: User | null
  onClose: () => void
  onSuccess: () => void
}

// Mock user service - replace with actual service
const userService = {
  createUser: async (data: CreateUserRequest) => {
    // Mock implementation
    return { data: { id: Date.now().toString(), ...data } }
  },
  updateUser: async (id: string, data: UpdateUserRequest) => {
    // Mock implementation
    return { data: { id, ...data } }
  },
}

export function UserModal({ visible, user, onClose, onSuccess }: UserModalProps) {
  const [form] = Form.useForm()
  const isEdit = !!user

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
    if (visible && user) {
      form.setFieldsValue({
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
      })
    } else if (visible) {
      form.resetFields()
    }
  }, [visible, user, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      
      if (isEdit && user) {
        updateMutation.mutate({ id: user.id, data: values })
      } else {
        createMutation.mutate(values)
      }
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    onClose()
  }

  return (
    <Modal
      title={isEdit ? '编辑用户' : '新增用户'}
      open={visible}
      onOk={handleSubmit}
      onCancel={handleCancel}
      confirmLoading={createMutation.isPending || updateMutation.isPending}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          role: 'user',
          status: 'active',
        }}
      >
        <Form.Item
          label="用户名"
          name="username"
          rules={[
            { required: true, message: '请输入用户名' },
            { min: 3, max: 20, message: '用户名长度为3-20个字符' },
            { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线' },
          ]}
        >
          <Input placeholder="请输入用户名" disabled={isEdit} />
        </Form.Item>

        <Form.Item
          label="邮箱"
          name="email"
          rules={[
            { required: true, message: '请输入邮箱' },
            { type: 'email', message: '请输入有效的邮箱地址' },
          ]}
        >
          <Input placeholder="请输入邮箱" />
        </Form.Item>

        <Form.Item
          label="姓名"
          name="name"
          rules={[
            { required: true, message: '请输入姓名' },
            { max: 50, message: '姓名不能超过50个字符' },
          ]}
        >
          <Input placeholder="请输入姓名" />
        </Form.Item>

        {!isEdit && (
          <Form.Item
            label="密码"
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码至少6个字符' },
            ]}
          >
            <Input.Password placeholder="请输入密码" />
          </Form.Item>
        )}

        <Form.Item
          label="用户角色"
          name="role"
          rules={[{ required: true, message: '请选择用户角色' }]}
        >
          <Select placeholder="请选择用户角色">
            <Option value="admin">管理员</Option>
            <Option value="manager">管理者</Option>
            <Option value="user">普通用户</Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="用户状态"
          name="status"
          rules={[{ required: true, message: '请选择用户状态' }]}
        >
          <Select placeholder="请选择用户状态">
            <Option value="active">活跃</Option>
            <Option value="inactive">非活跃</Option>
            <Option value="banned">已禁用</Option>
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  )
}
