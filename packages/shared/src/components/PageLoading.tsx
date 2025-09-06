import React from 'react'
import { Spin } from 'antd'

interface PageLoadingProps {
  tip?: string
  size?: 'small' | 'default' | 'large'
}

export const PageLoading: React.FC<PageLoadingProps> = ({ 
  tip = '加载中...', 
  size = 'large' 
}) => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '200px',
        width: '100%'
      }}
    >
      <Spin size={size} tip={tip}>
        <div style={{ minHeight: '50px', minWidth: '50px' }} />
      </Spin>
    </div>
  )
}

export default PageLoading
