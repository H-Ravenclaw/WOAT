/**
 * QueryProvider - TanStack Query Provider 组件
 */

import React from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { queryClient } from './config'

export interface QueryProviderProps {
  children: React.ReactNode
  /**
   * 是否显示开发工具
   * @default true (仅在开发环境)
   */
  showDevtools?: boolean
}

/**
 * Query Provider 组件
 * 在应用根组件使用，提供 TanStack Query 功能
 */
export const QueryProvider: React.FC<QueryProviderProps> = ({ 
  children, 
  showDevtools = true 
}) => {
  const isDev = import.meta.env?.DEV || process.env.NODE_ENV === 'development'
  
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {isDev && showDevtools && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      )}
    </QueryClientProvider>
  )
}

