import React from 'react'
import {
  ThunderboltOutlined,
  RocketOutlined,
  ApiOutlined,
  RadarChartOutlined,
  BulbOutlined,
  StarOutlined,
  DashboardOutlined,
  SettingOutlined,
  BarChartOutlined
} from '@ant-design/icons'

export type ModalIconType = 
  | 'thunderbolt'
  | 'rocket'
  | 'api'
  | 'radar'
  | 'bulb'
  | 'star'
  | 'dashboard'
  | 'setting'
  | 'barchart'

const iconMap = {
  thunderbolt: ThunderboltOutlined,
  rocket: RocketOutlined,
  api: ApiOutlined,
  radar: RadarChartOutlined,
  bulb: BulbOutlined,
  star: StarOutlined,
  dashboard: DashboardOutlined,
  setting: SettingOutlined,
  barchart: BarChartOutlined
}

export interface ModalTitleProps {
  title: string
  icon?: ModalIconType
}

/**
 * 科技感模态框标题组件
 * 用于配合 modals.scss 样式系统使用
 */
export const ModalTitle: React.FC<ModalTitleProps> = ({ title, icon = 'rocket' }) => {
  const IconComponent = iconMap[icon]
  
  return (
    <span className="tech-modal-title">
      <IconComponent className="tech-modal-title__icon" />
      <span className="tech-modal-title__text">{title}</span>
    </span>
  )
}

/**
 * 快速生成模态框标题的工具函数
 */
export const createModalTitle = (title: string, icon: ModalIconType = 'rocket') => {
  return <ModalTitle title={title} icon={icon} />
}

export default ModalTitle
