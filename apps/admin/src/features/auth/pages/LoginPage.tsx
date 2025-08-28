import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Space } from 'antd';
import { UserOutlined, LockOutlined, KeyOutlined } from '@ant-design/icons';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { login as sharedLogin } from '@shared';
import { APP_CONSTANTS } from '@shared/config';
import styles from './LoginPage.module.scss';

const { Title, Text } = Typography;

interface LoginForm {
  username: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setToken } = useAuthStore();
  const [loginMode, setLoginMode] = useState<'form' | 'token'>('token');
  const [tokenInput, setTokenInput] = useState(
    localStorage.getItem(APP_CONSTANTS.ACCESS_TOKEN) || ''
  );

  const loginMutation = useMutation({
    mutationFn: (values: LoginForm) => sharedLogin(values),
    onSuccess: (data: any) => {
      login(data.user, data.token);
      message.success('登录成功');
      navigate('/', { replace: true });
    },
    onError: (error: any) => {
      message.error(error.message || '登录失败');
    },
  });

  const onFinish = (values: LoginForm) => {
    loginMutation.mutate({
      username: values.username,
      password: values.password,
    });
  };

  const handleTokenLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tokenInput.trim()) {
      try {
        setToken(tokenInput.trim());
        // Token 设置后，系统会自动通过 useAppInit hook 进行初始化
        navigate('/dashboard');
      } catch (error) {
        console.error('Token login failed:', error);
      }
    } else {
      message.error('请输入有效的 Token');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <Card className={styles.card}>
          <div className={styles.header}>
            <Title level={1}>IoT管理系统</Title>
            <Text type="secondary">欢迎登录物联网设备管理平台</Text>
          </div>

          {loginMode === 'form' ? (
            <>
              <Form
                name="login"
                className={styles.form}
                onFinish={onFinish}
                autoComplete="off"
                size="large"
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

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    className={styles.submitButton}
                    loading={loginMutation.isPending}
                    block
                  >
                    登录
                  </Button>
                </Form.Item>
              </Form>

              <div className={styles.switchMode}>
                <Button 
                  type="link" 
                  onClick={() => setLoginMode('token')}
                  icon={<KeyOutlined />}
                >
                  使用 Token 登录
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className={styles.tokenLogin}>
                <Space direction="vertical" style={{ width: '100%' }} size="large">
                  <Text type="secondary">输入后端颁发的 Access Token</Text>
                  <Input
                    placeholder="请输入 Access Token"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    prefix={<KeyOutlined />}
                    size="large"
                  />
                  <Button
                    type="primary"
                    block
                    size="large"
                    onClick={handleTokenLogin}
                    className={styles.submitButton}
                  >
                    设置 Token 并进入
                  </Button>
                </Space>
              </div>

              <div className={styles.switchMode}>
                <Button 
                  type="link" 
                  onClick={() => setLoginMode('form')}
                  icon={<UserOutlined />}
                >
                  使用账号密码登录
                </Button>
              </div>
            </>
          )}

          <div className={styles.footer}>
            <Text>IoT Management System 2024</Text>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
