/**
 * 登录页面
 * 设计模式：命令模式 - 封装登录操作
 */

import React, { useState, useEffect } from 'react'
import { Form, Input, Button, message } from 'antd'
import { UserOutlined, LockOutlined, LoadingOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../services/store/authStore'
import { authApi } from '@shared'
import type { User } from '../../services/store/authStore'
import '../../assets/styles/pages/login.scss'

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
  const { login, isAuthenticated, initialized } = useAuthStore()

  // 🔥 安全措施：如果用户已登录，自动跳转到 dashboard
  useEffect(() => {
    if (initialized && isAuthenticated) {
      console.log('✅ Admin: 用户已登录，跳转到 dashboard')
      navigate('/dashboard', { replace: true })
    }
  }, [initialized, isAuthenticated, navigate])

  // 登录处理
  const handleLogin = async (values: LoginForm) => {
    try {
      setLoading(true)
      
      // 第1步：调用登录API
      const loginResponse = await authApi.login({
        account: values.username,
        password: values.password
      })
      
      if (loginResponse.code === 200) {
        // 第2步：登录成功后，获取用户信息
        try {
          const userResponse = await authApi.getUserInfo()
          
          if (userResponse.code === 200 && userResponse.data) {
            // Cookie认证模式成功，设置用户信息
            // 转换shared User到admin User格式
            const adminUser = {
              ...userResponse.data,
              id: String(userResponse.data.id),
              username: userResponse.data.account || userResponse.data.name || ''
            }
            login(adminUser)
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
    <div className="login-container">
      <div className="login-card">
        {/* 登录头部 */}
        <div className="login-header">
          <h1 className="login-logo">WOAT</h1>
          <p className="login-subtitle">气象数据监测云平台</p>
        </div>

        {/* 登录表单 */}
        <Form
          className="login-form"
          name="login"
          onFinish={handleLogin}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="请输入用户名"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item>
            <Button
              className="login-submit-btn"
              htmlType="submit"
              loading={loading}
              disabled={loading}
              icon={loading ? <LoadingOutlined /> : null}
            >
              {loading ? '登录中...' : '立即登录'}
            </Button>
          </Form.Item>
        </Form>

        {/* 测试账号信息 */}
        <div className="login-demo-info">
          <div className="demo-title">测试账号</div>
          <div className="demo-account">
            <span className="account-role">管理员:</span>
            <span className="account-credentials">admin / 123456</span>
          </div>
          <div className="demo-account">
            <span className="account-role">普通用户:</span>
            <span className="account-credentials">user / 123456</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
