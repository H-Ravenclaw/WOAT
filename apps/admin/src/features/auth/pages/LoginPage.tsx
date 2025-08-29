import React, { useEffect } from 'react';
import { Button, Card, Typography } from 'antd';
import { config } from '@shared/config';
import styles from './LoginPage.module.scss';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  // Cookie 会话：Admin 不提供本地登录表单，统一跳转到门户登录页
  useEffect(() => {
    const loginUrl = config.auth.loginUrl || '/login';
    // 若当前并非从登录页返回，这里直接跳转门户登录
    if (!/\/login(\b|\/|$)/.test(window.location.pathname)) {
      window.location.replace(loginUrl);
    }
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <Card className={styles.card}>
          <div className={styles.header}>
            <Title level={1}>IoT管理系统</Title>
            <Text type="secondary">欢迎登录物联网设备管理平台</Text>
          </div>

          <div style={{ marginTop: 24 }}>
            <Button type="primary" onClick={() => window.location.replace(config.auth.loginUrl || '/login')} block>
              前往门户登录
            </Button>
          </div>

          <div className={styles.footer}>
            <Text>IoT Management System 2024</Text>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
