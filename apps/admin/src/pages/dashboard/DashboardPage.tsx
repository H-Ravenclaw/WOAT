/**
 * 仪表板页面
 * 设计模式：观察者模式 - 响应数据变化更新UI
 */

import React from 'react'
import { Row, Col, Card, Statistic, Typography } from 'antd'
import {
  UserOutlined,
  ApiOutlined,
  CheckCircleOutlined,
  AlertOutlined
} from '@ant-design/icons'

const { Title } = Typography

// ===================================
// 模拟数据
// ===================================

const stats = [
  {
    title: '在线用户',
    value: 156,
    icon: <UserOutlined />,
    color: '#52c41a'
  },
  {
    title: '设备总数',
    value: 2340,
    icon: <ApiOutlined />,
    color: '#1890ff'
  },
  {
    title: '在线设备',
    value: 1987,
    icon: <CheckCircleOutlined />,
    color: '#52c41a'
  },
  {
    title: '告警数量',
    value: 12,
    icon: <AlertOutlined />,
    color: '#ff4d4f'
  }
]

// ===================================
// 组件实现
// ===================================

const DashboardPage: React.FC = () => {
  return (
    <div>
      <Title level={2} style={{ marginBottom: 24 }}>
        系统仪表板
      </Title>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]}>
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} md={6} key={index}>
            <Card>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={React.cloneElement(stat.icon, { 
                  style: { color: stat.color } 
                })}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 图表区域 */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={16}>
          <Card title="设备状态趋势" style={{ height: 400 }}>
            <div className="flex-center" style={{ 
              height: 300, 
              color: '#999',
              fontSize: 16 
            }}>
              图表组件开发中...
            </div>
          </Card>
        </Col>
        
        <Col xs={24} lg={8}>
          <Card title="最新告警" style={{ height: 400 }}>
            <div className="flex-center" style={{ 
              height: 300, 
              color: '#999',
              fontSize: 16 
            }}>
              告警列表开发中...
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default DashboardPage
