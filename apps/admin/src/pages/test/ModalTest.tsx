/**
 * Modal 科技感标题测试页面
 * 用于展示不同图标效果
 */

import React, { useState } from 'react'
import { Modal, Button, Space, Card } from 'antd'
import { createModalTitle, AdminPageWrapper } from '@shared'
import type { ModalIconType } from '@shared'

const ModalTestPage: React.FC = () => {
  const [visibleModals, setVisibleModals] = useState<Record<string, boolean>>({})

  const openModal = (key: string) => {
    setVisibleModals(prev => ({ ...prev, [key]: true }))
  }

  const closeModal = (key: string) => {
    setVisibleModals(prev => ({ ...prev, [key]: false }))
  }

  const iconExamples: Array<{ icon: ModalIconType; title: string; desc: string }> = [
    { icon: 'api', title: '新增用户', desc: '火箭图标 - 通用科技感' },
    // { icon: 'rocket', title: '新增用户', desc: '火箭图标 - 通用科技感' },
    { icon: 'thunderbolt', title: '快速操作', desc: '闪电图标 - 性能相关' },
    { icon: 'api', title: 'API配置', desc: 'API图标 - 接口集成' },
    { icon: 'radar', title: '监控面板', desc: '雷达图标 - 扫描监控' },
    { icon: 'bulb', title: '智能提示', desc: '灯泡图标 - 创意提示' },
    { icon: 'star', title: '精选推荐', desc: '星星图标 - 推荐功能' },
    { icon: 'dashboard', title: '数据统计', desc: '仪表盘图标 - 数据相关' },
    { icon: 'setting', title: '系统设置', desc: '设置图标 - 配置管理' }
  ]

  return (
    <AdminPageWrapper 
      title="Modal 科技感标题测试" 
      description="展示不同图标效果的科技感模态框标题"
    >
      <Card title="点击按钮查看不同图标效果">
        <Space wrap size="middle">
          {iconExamples.map(({ icon, title, desc }) => (
            <Button
              key={icon}
              type="primary"
              onClick={() => openModal(icon)}
            >
              {title}
            </Button>
          ))}
        </Space>

        {/* 渲染所有模态框 */}
        {iconExamples.map(({ icon, title, desc }) => (
          <Modal
            key={icon}
            open={visibleModals[icon] || false}
            title={createModalTitle(title, icon)}
            onOk={() => closeModal(icon)}
            onCancel={() => closeModal(icon)}
            width={600}
          >
            <div style={{ padding: '20px 0' }}>
              <p><strong>图标类型：</strong>{icon}</p>
              <p><strong>标题文本：</strong>{title}</p>
              <p><strong>使用场景：</strong>{desc}</p>
              <p style={{ marginTop: '20px', color: '#666' }}>
                这是科技感模态框标题的演示效果，图标会有呼吸脉冲动画，配合蓝绿渐变文字，呈现现代科技风格。
              </p>
            </div>
          </Modal>
        ))}
      </Card>

      <Card title="使用示例代码" style={{ marginTop: '20px' }}>
        <pre style={{ 
          background: '#f5f5f5', 
          padding: '16px', 
          borderRadius: '4px',
          overflow: 'auto' 
        }}>
{`// 1. 导入组件
import { Modal } from 'antd'
import { createModalTitle } from '@shared'

// 2. 使用（推荐）
<Modal
  open={visible}
  title={createModalTitle('新增用户', 'rocket')}
  onOk={handleOk}
  onCancel={handleCancel}
>
  {/* 内容 */}
</Modal>

// 3. 可选图标类型
'rocket'      // 🚀 火箭 - 通用科技感
'thunderbolt' // ⚡ 闪电 - 性能速度
'api'         // 🔌 API - 接口集成
'radar'       // 📡 雷达 - 监控扫描
'bulb'        // 💡 灯泡 - 创意提示
'star'        // ⭐ 星星 - 推荐收藏
'dashboard'   // 📊 仪表盘 - 数据统计
'setting'     // ⚙️ 设置 - 配置管理`}
        </pre>
      </Card>
    </AdminPageWrapper>
  )
}

export default ModalTestPage
