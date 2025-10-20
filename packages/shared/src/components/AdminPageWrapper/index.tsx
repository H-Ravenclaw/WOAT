import React from 'react'
import './style.scss'

export interface AdminPageWrapperProps {
  children: React.ReactNode
  title?: string
  description?: string
  className?: string
  /** 页面头部右侧的操作区域 */
  headerActions?: React.ReactNode
  /** 是否启用科技感动画效果，默认为 true */
  enableAnimations?: boolean
  /** 是否启用粒子背景效果，默认为 true */
  enableParticles?: boolean
  /** 是否启用网格背景效果，默认为 true */
  enableGrid?: boolean
}

export const AdminPageWrapper: React.FC<AdminPageWrapperProps> = ({
  children,
  title,
  description,
  className = '',
  headerActions,
  enableAnimations = true,
  enableParticles = true,
  enableGrid = true
}) => {
  const wrapperClassName = [
    'admin-page-wrapper',
    'admin-tech-page',
    enableAnimations ? 'animations-enabled' : '',
    enableParticles ? 'particles-enabled' : '',
    enableGrid ? 'grid-enabled' : '',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className={wrapperClassName}>
      {/* 科技感装饰元素 */}
      {enableGrid && (
        <>
          <div className="circuit-board-overlay" />
          <div className="data-stream-lines" />
        </>
      )}
      
      {/* 粒子背景效果 */}
      {enableParticles && (
        <div className="particle-background">
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} className={`particle particle-${(i % 5) + 1}`} />
          ))}
        </div>
      )}

      {/* 浮动光效 */}
      {enableAnimations && (
        <div className="floating-lights">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={`light light-${i + 1}`} />
          ))}
        </div>
      )}

      {/* 页面内容 */}
      <div className="page-content">
        {(title || description || headerActions) && (
          <div className="page-header">
            <div className="page-header__info">
              {title && <h1 className="page-title">{title}</h1>}
              {description && <p className="page-description">{description}</p>}
            </div>
            {headerActions && (
              <div className="page-header__actions">
                {headerActions}
              </div>
            )}
          </div>
        )}
        
        <div className="page-main">
          {children}
        </div>
      </div>
    </div>
  )
}

export default AdminPageWrapper

// 导出 Modal 相关组件
export { ModalTitle, createModalTitle } from './ModalTitle'
export type { ModalTitleProps, ModalIconType } from './ModalTitle'
