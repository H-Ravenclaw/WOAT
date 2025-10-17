/**
 * 科技感仪表板页面
 * 设计理念：现代科技风格，明亮主题，丰富动画效果
 */

import React, { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Progress, Avatar, Tag, List, Badge } from 'antd'
import { AdminPageWrapper } from '@shared'
import {
  UserOutlined,
  ApiOutlined,
  CheckCircleOutlined,
  AlertOutlined,
  RocketOutlined,
  ThunderboltOutlined,
  CloudServerOutlined,
  SafetyCertificateOutlined,
  TrophyOutlined,
  HeartOutlined,
  EyeOutlined,
  MessageOutlined
} from '@ant-design/icons'
import RealtimeChart from './components/RealtimeChart'
import DataFlow from './components/DataFlow'
import './dashboard.scss'

// ===================================
// 类型定义
// ===================================

interface StatCardData {
  title: string
  value: number
  icon: React.ReactNode
  trend: number
  color: string
  unit?: string
}

interface ActivityData {
  id: string
  user: string
  action: string
  target: string
  time: string
  avatar: string
  type: 'success' | 'warning' | 'info'
}

interface PerformanceData {
  label: string
  value: number
  color: string
  icon: React.ReactNode
}

// ===================================
// 模拟数据
// ===================================

const statsData: StatCardData[] = [
  {
    title: '在线用户',
    value: 2847,
    icon: <UserOutlined />,
    trend: 12.5,
    color: '#00d4ff',
    unit: ''
  },
  {
    title: '系统设备',
    value: 15642,
    icon: <CloudServerOutlined />,
    trend: 8.2,
    color: '#00ff88',
    unit: '台'
  },
  {
    title: '运行效率',
    value: 98.7,
    icon: <ThunderboltOutlined />,
    trend: 2.1,
    color: '#ff6b00',
    unit: '%'
  },
  {
    title: '安全评分',
    value: 95,
    icon: <SafetyCertificateOutlined />,
    trend: 1.8,
    color: '#ff0080',
    unit: '分'
  }
]

const performanceData: PerformanceData[] = [
  { label: 'CPU 使用率', value: 65, color: '#00d4ff', icon: <ThunderboltOutlined /> },
  { label: '内存占用', value: 78, color: '#00ff88', icon: <CloudServerOutlined /> },
  { label: '网络带宽', value: 42, color: '#ff6b00', icon: <ApiOutlined /> },
  { label: '存储空间', value: 55, color: '#ff0080', icon: <SafetyCertificateOutlined /> }
]

const recentActivities: ActivityData[] = [
  {
    id: '1',
    user: '张小明',
    action: '登录系统',
    target: '管理后台',
    time: '2分钟前',
    avatar: '/api/avatar/1',
    type: 'success'
  },
  {
    id: '2',
    user: '李小红',
    action: '更新配置',
    target: '设备管理',
    time: '5分钟前',
    avatar: '/api/avatar/2',
    type: 'info'
  },
  {
    id: '3',
    user: '王大力',
    action: '处理告警',
    target: '监控中心',
    time: '8分钟前',
    avatar: '/api/avatar/3',
    type: 'warning'
  },
  {
    id: '4',
    user: '赵小美',
    action: '数据备份',
    target: '数据中心',
    time: '12分钟前',
    avatar: '/api/avatar/4',
    type: 'success'
  }
]

// ===================================
// 组件实现
// ===================================

const DashboardPage: React.FC = () => {
  const [animationStarted, setAnimationStarted] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    // 启动页面动画
    setTimeout(() => setAnimationStarted(true), 100)
    
    // 时钟更新
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <AdminPageWrapper 
      title="智能运维控制台"
      description="系统运行稳定 · 数据实时同步 · AI 智能分析"
      enableGrid={false}
      enableParticles={false}
      className={`dashboard-container ${animationStarted ? 'animated' : ''}`}
    >
      {/* Dashboard 特有的粒子背景效果 */}
      <div className="particle-background">
        {Array.from({ length: 50 }).map((_, i) => (
          <div key={i} className={`particle particle-${i % 5 + 1}`} />
        ))}
      </div>

      {/* 时间显示区 */}
      <div className="dashboard-time-section" style={{ marginBottom: '24px' }}>
        <div className="time-display" style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          alignItems: 'center',
          gap: '20px',
          padding: '16px',
          background: 'rgba(255, 255, 255, 0.8)',
          borderRadius: '12px',
          border: '1px solid rgba(59, 130, 246, 0.2)',
          boxShadow: '0 4px 15px rgba(59, 130, 246, 0.1)'
        }}>
          <div className="current-time" style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#3b82f6',
            fontFamily: 'Courier New, monospace'
          }}>
            {currentTime.toLocaleTimeString()}
          </div>
          <div className="current-date" style={{
            fontSize: '14px',
            color: '#64748b'
          }}>
            {currentTime.toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              weekday: 'long'
            })}
          </div>
        </div>
      </div>

      {/* 核心统计卡片 */}
      <Row gutter={[24, 24]} className="stats-row">
        {statsData.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card 
              className={`stat-card stat-card-${index + 1}`}
              styles={{ body: { padding: '24px' } }}
            >
              <div className="stat-content">
                <div className="stat-icon" style={{ color: stat.color }}>
                  {stat.icon}
                  <div className="icon-glow" style={{ boxShadow: `0 0 20px ${stat.color}40` }} />
                </div>
                <div className="stat-info">
                  <div className="stat-value">
                    <span className="value-number">{stat.value.toLocaleString()}</span>
                    <span className="value-unit">{stat.unit}</span>
                  </div>
                  <div className="stat-title">{stat.title}</div>
                  <div className="stat-trend">
                    <span className={`trend ${stat.trend > 0 ? 'positive' : 'negative'}`}>
                      {stat.trend > 0 ? '+' : ''}{stat.trend}%
                    </span>
                    <span className="trend-label">较昨日</span>
                  </div>
                </div>
              </div>
              <div className="stat-wave" style={{ background: `linear-gradient(90deg, transparent, ${stat.color}20, transparent)` }} />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 主要内容区域 */}
      <Row gutter={[24, 24]} className="main-content">
        {/* 性能监控 */}
        <Col xs={24} xl={16}>
          <Card 
            title={
              <div className="card-title">
                <TrophyOutlined />
                <span>系统性能监控</span>
                <div className="pulse-indicator" />
              </div>
            }
            className="performance-card"
          >
            <Row gutter={[16, 16]}>
              {performanceData.map((item, index) => (
                <Col xs={24} sm={12} key={index}>
                  <div className={`performance-item item-${index + 1}`}>
                    <div className="performance-header">
                      <div className="performance-icon" style={{ color: item.color }}>
                        {item.icon}
                      </div>
                      <div className="performance-info">
                        <div className="performance-label">{item.label}</div>
                        <div className="performance-value">
                          {item.value}%
                        </div>
                      </div>
                    </div>
                    <Progress
                      percent={item.value}
                      showInfo={false}
                      strokeColor={{
                        '0%': item.color,
                        '100%': `${item.color}80`
                      }}
                      trailColor="rgba(255,255,255,0.1)"
                      size={8}
                      className="performance-progress"
                    />
                  </div>
                </Col>
              ))}
            </Row>

            {/* 实时数据流 */}
            <div className="data-stream">
              <div className="stream-lines">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className={`stream-line line-${i + 1}`} />
                ))}
              </div>
            </div>
          </Card>
        </Col>

        {/* 活动日志 */}
        <Col xs={24} xl={8}>
          <Card 
            title={
              <div className="card-title">
                <EyeOutlined />
                <span>实时活动</span>
                <Badge count={recentActivities.length} showZero color="#00d4ff" />
              </div>
            }
            className="activity-card"
          >
            <List
              dataSource={recentActivities}
              renderItem={(item, index) => (
                <List.Item className={`activity-item item-${index + 1}`}>
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        size={40}
                        style={{ 
                          background: `linear-gradient(135deg, #00d4ff, #0080ff)`,
                          border: '2px solid rgba(255,255,255,0.2)'
                        }}
                        icon={<UserOutlined />}
                      />
                    }
                    title={
                      <div className="activity-title">
                        <span className="user-name">{item.user}</span>
                        <Tag color={item.type === 'success' ? 'green' : item.type === 'warning' ? 'orange' : 'blue'}>
                          {item.action}
                        </Tag>
                      </div>
                    }
                    description={
                      <div className="activity-desc">
                        <span className="target">{item.target}</span>
                        <span className="time">{item.time}</span>
                      </div>
                    }
                  />
                  <div className="activity-glow" />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* 数据可视化区域 */}
      <Row gutter={[24, 24]} className="visualization-row" style={{ marginTop: 24 }}>
        <Col xs={24} lg={16}>
          <Card 
            title={
              <div className="card-title">
                <RocketOutlined />
                <span>实时监控图表</span>
                <div className="pulse-indicator" />
              </div>
            }
            className="chart-card"
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} md={12}>
                <RealtimeChart 
                  title="CPU 使用率" 
                  color="#00d4ff" 
                  height={180} 
                />
              </Col>
              <Col xs={24} md={12}>
                <RealtimeChart 
                  title="内存占用" 
                  color="#00ff88" 
                  height={180} 
                />
              </Col>
              <Col xs={24} md={12}>
                <RealtimeChart 
                  title="网络流量" 
                  color="#ff6b00" 
                  height={180} 
                />
              </Col>
              <Col xs={24} md={12}>
                <RealtimeChart 
                  title="磁盘I/O" 
                  color="#ff0080" 
                  height={180} 
                />
              </Col>
            </Row>
          </Card>
        </Col>
        
        <Col xs={24} lg={8}>
          <Card 
            title={
              <div className="card-title">
                <MessageOutlined />
                <span>数据流向</span>
                <Badge count="实时" color="#00d4ff" />
              </div>
            }
            className="dataflow-card"
          >
            <DataFlow />
          </Card>
        </Col>
      </Row>

      {/* 底部状态栏 */}
      <div className="status-bar">
        <div className="status-item">
          <HeartOutlined className="status-icon" />
          <span>系统健康</span>
          <div className="status-indicator healthy" />
        </div>
        <div className="status-item">
          <MessageOutlined className="status-icon" />
          <span>实时连接</span>
          <div className="status-indicator connected" />
        </div>
        <div className="status-item">
          <RocketOutlined className="status-icon" />
          <span>AI 分析</span>
          <div className="status-indicator active" />
        </div>
      </div>

      {/* 浮动光效 */}
      <div className="floating-lights">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`light light-${i + 1}`} />
        ))}
      </div>
    </AdminPageWrapper>
  )
}

export default DashboardPage