/**
 * 页面加载组件
 */

import React from 'react'
import { Spin } from 'antd'

export interface PageLoadingProps {
  tip?: string
  size?: 'small' | 'default' | 'large'
}

export const PageLoading: React.FC<PageLoadingProps> = ({ 
  tip = '加载中...', 
  size = 'large' 
}) => {
  return (
    <div className="flex-center" style={{ height: '100vh' }}>
      <Spin size={size} tip={tip} />
    </div>
  )
}
