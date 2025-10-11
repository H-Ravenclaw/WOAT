/**
 * 登录页面
 * 设计模式：命令模式 - 封装登录操作
 */

import React, { useState } from 'react'
import { Form, Input, Button, Card, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../services/store/authStore'
import { authApi } from '@shared'
import type { User } from '../../services/store/authStore'

// ===================================
// 类型定义
// ===================================

interface LoginForm {
  username: string
  password: string
}

// ===================================
// 组件实现
// ===================================

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuthStore()

  // 登录处理
  const handleLogin = async (values: LoginForm) => {
    try {
      setLoading(true)
      
      // 第1步：调用登录API
      const loginResponse = await authApi.login({
        username: values.username,
        password: values.password
      })
      
      if (loginResponse.code === 200) {
        // 第2步：登录成功后，获取用户信息
        try {
          const userResponse = await authApi.getUserInfo()
          
          if (userResponse.code === 200 && userResponse.data) {
            // Cookie认证模式成功，设置用户信息
            login(userResponse.data)
            message.success('登录成功')
            navigate('/dashboard')
          } else {
            throw new Error('获取用户信息失败')
          }
        } catch (userError) {
          console.error('获取用户信息错误:', userError)
          throw new Error('登录成功但获取用户信息失败')
        }
      } else {
        throw new Error(loginResponse.message || '登录失败')
      }
    } catch (error: any) {
      console.error('登录错误:', error)
      message.error(error.message || '登录失败，请检查用户名和密码')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card
      style={{ width: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
      bodyStyle={{ padding: 32 }}
    >
      <div className="text-center" style={{ marginBottom: 32 }}>
        <h1 style={{ color: '#1890ff', margin: 0 }}>WOAT</h1>
        <p style={{ color: '#666', margin: '8px 0 0' }}>气象数据监测云平台</p>
      </div>

      <Form
        name="login"
        size="large"
        onFinish={handleLogin}
        autoComplete="off"
      >
        <Form.Item
          name="username"
          rules={[{ required: true, message: '请输入用户名' }]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="用户名"
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[{ required: true, message: '请输入密码' }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="密码"
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 16 }}>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            style={{ height: 44 }}
          >
            登录
          </Button>
        </Form.Item>
      </Form>

      {/* 测试账号提示 */}
      <div style={{
        padding: 16,
        background: '#f6f8fa',
        borderRadius: 6,
        fontSize: 12,
        color: '#666'
      }}>
        <div><strong>测试账号:</strong></div>
        <div>管理员: admin / 123456</div>
        <div>普通用户: user / 123456</div>
      </div>
    </Card>
  )
}

export default LoginPage
