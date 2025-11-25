/**
 * 修改密码页面
 * 参照 demo 项目的修改密码功能实现
 */

import React, { useState } from 'react'
import { AdminPageWrapper, userApi } from '@shared'
import { useAuthStore } from '@/services/store/authStore'
import { Card, Form, Input, Button, message, Alert } from 'antd'
import { showErrorMessage } from '@/shared'
import { LockOutlined, SaveOutlined } from '@ant-design/icons'
import './style.scss'

interface PasswordFormData {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

const ChangePassword: React.FC = () => {
  const { user } = useAuthStore()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  // 提交修改密码
  const handleSubmit = async (values: PasswordFormData) => {
    try {
      setLoading(true)
      await userApi.changePassword({
        id: user?.id,
        oldPwd: values.oldPassword,
        password: values.newPassword
      })
      message.success('密码修改成功，请重新登录')
      form.resetFields()
      // 可选：延迟后自动跳转到登录页
      // setTimeout(() => {
      //   window.location.href = '/login'
      // }, 2000)
    } catch (error) {
      console.error('修改密码失败:', error)
      showErrorMessage(message, error, '修改密码失败')
    } finally {
      setLoading(false)
    }
  }

  // 确认密码验证器
  const confirmPasswordValidator = (_: any, value: string) => {
    if (!value || form.getFieldValue('newPassword') === value) {
      return Promise.resolve()
    }
    return Promise.reject(new Error('两次输入的密码不一致'))
  }

  return (
    <AdminPageWrapper
      title="修改密码"
      description="定期更新密码以保证账号安全"
    >
      <div className="change-password-page">
        <Card className="password-card">
          <Alert
            message="密码安全提示"
            description="建议使用包含大小写字母、数字和特殊字符的强密码，长度不少于8位。"
            type="info"
            showIcon
            style={{ marginBottom: 24 }}
          />

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            autoComplete="off"
          >
            <Form.Item
              label="原密码"
              name="oldPassword"
              rules={[
                { required: true, message: '请输入原密码' }
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="请输入原密码"
                autoComplete="current-password"
              />
            </Form.Item>

            <Form.Item
              label="新密码"
              name="newPassword"
              rules={[
                { required: true, message: '请输入新密码' },
                { min: 6, message: '密码长度不能少于6位' },
                { max: 20, message: '密码长度不能超过20位' },
                // 可选：增加密码强度验证
                // { 
                //   pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
                //   message: '密码必须包含大小写字母和数字'
                // }
              ]}
              hasFeedback
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="请输入新密码（6-20位）"
                autoComplete="new-password"
              />
            </Form.Item>

            <Form.Item
              label="确认密码"
              name="confirmPassword"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: '请确认新密码' },
                { validator: confirmPasswordValidator }
              ]}
              hasFeedback
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="请再次输入新密码"
                autoComplete="new-password"
              />
            </Form.Item>

            <Form.Item style={{ marginTop: 32 }}>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                icon={<SaveOutlined />}
                block
              >
                确认修改
              </Button>
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="default"
                size="large"
                onClick={() => form.resetFields()}
                block
              >
                重置表单
              </Button>
            </Form.Item>
          </Form>

          <div className="password-tips">
            <h4>密码设置建议：</h4>
            <ul>
              <li>使用至少8个字符的密码</li>
              <li>包含大小写字母、数字和特殊字符</li>
              <li>避免使用个人信息（如生日、电话号码）</li>
              <li>定期更换密码（建议每3个月）</li>
              <li>不要在多个网站使用相同的密码</li>
            </ul>
          </div>
        </Card>
      </div>
    </AdminPageWrapper>
  )
}

export default ChangePassword
