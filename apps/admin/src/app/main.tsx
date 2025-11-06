/**
 * 应用入口文件
 * 设计理念：简洁启动，模块化配置
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider, App as AntdApp } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { App } from './App'
import { bootstrapAuthApp, fetchMe, config, authApi } from '@shared'
import { useAuthStore } from '../services/store/authStore'
import '../assets/styles/main.scss'
import '../assets/styles/layouts/main-layout.scss'

// 创建React Query客户端
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000 // 5分钟
    }
  }
})

// 应用引导函数
async function bootstrap() {
  try {
    // 🔥 使用标准的 bootstrapAuthApp 进行认证初始化
    const ok = await bootstrapAuthApp({
      sessionMode: 'cookie',
      validateOnBoot: config.auth.validateOnBoot,
      publicRoutes: ['/login', '/debug'],
      fetchMe: async () => {
        try {
          const user = await fetchMe()
          return user
        } catch (error) {
          useAuthStore.getState().logout()
          throw error
        }
      },
      setUser: (user) => {
        useAuthStore.getState().setUser(user)
      },
      setInitialized: (initialized) => {
        useAuthStore.getState().setInitialized(initialized)
      },
    })
    
    // 🔥 重新获取最新的 store 状态（bootstrapAuthApp 已经更新了状态）
    const store = useAuthStore.getState()
    
    // 认证成功后获取权限
    if (ok && store.isAuthenticated) {
      
      // 🔥 获取用户权限列表（必须等待完成后再渲染应用）
      try {
        const permsResponse = await authApi.getPermissions()
        const permissions = (permsResponse as any).data || permsResponse || []
        
        if (Array.isArray(permissions)) {
          store.setPermissions(permissions)
        } else {
          console.warn('⚠️ 权限数据格式异常:', permissions)
          store.setPermissions([])
        }
      } catch (error) {
        console.error('❌ 获取权限失败:', error)
        store.setPermissions([])
      }
    } else {
      // console.log('⚠️ Admin 应用认证初始化未通过，可能是未登录或在公开路由')
    }
  } catch (error) {
    console.error('❌ Admin 应用启动失败:', error)
    // 即使失败也要标记为已初始化，避免阻塞应用
    useAuthStore.getState().setInitialized(true)
  }
  
  // 🔥 等待所有初始化完成后再渲染应用
  // 这样可以确保权限数据在首次渲染前就已经加载完成
  
  // 渲染应用
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <ConfigProvider
          locale={zhCN}
          theme={{
            token: {
              // 主色系
              colorPrimary: '#1890ff',
              colorSuccess: '#52c41a',
              colorWarning: '#faad14',
              colorError: '#ff4d4f',
              colorInfo: '#13c2c2',
              
              // 中性色
              colorTextBase: '#262626',
              colorTextSecondary: '#595959',
              colorTextTertiary: '#8c8c8c',
              colorTextQuaternary: '#bfbfbf',
              
              // 背景色
              colorBgBase: '#ffffff',
              colorBgContainer: '#ffffff',
              colorBgElevated: '#ffffff',
              colorBgLayout: '#f0f2f5',
              
              // 边框和分割线
              colorBorder: '#d9d9d9',
              colorBorderSecondary: '#e8e8e8',
              colorSplit: '#e8e8e8',
              
              // 圆角
              borderRadius: 6,
              borderRadiusLG: 8,
              borderRadiusXS: 2,
              borderRadiusSM: 4,
              
              // 字体
              fontSize: 14,
              fontSizeLG: 16,
              fontSizeXL: 20,
              fontSizeSM: 12,
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
              
              // 间距
              padding: 16,
              paddingLG: 24,
              paddingXL: 32,
              paddingSM: 12,
              paddingXS: 8,
              
              // 阴影
              boxShadow: '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
              boxShadowSecondary: '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
              
              // 动画
              motionDurationSlow: '0.3s',
              motionDurationMid: '0.2s',
              motionDurationFast: '0.1s',
            },
            components: {
              // 按钮组件定制
              Button: {
                primaryShadow: '0 4px 12px rgba(24, 144, 255, 0.3)',
                defaultShadow: 'none',
              },
              // 表格组件定制
              Table: {
                headerBg: 'linear-gradient(135deg, #fafbfc 0%, #f1f3f6 100%)',
                headerSortActiveBg: 'rgba(24, 144, 255, 0.05)',
                rowHoverBg: 'rgba(24, 144, 255, 0.02)',
              },
              // 卡片组件定制
              Card: {
                boxShadowTertiary: '0 4px 12px rgba(0, 0, 0, 0.05)',
              },
              // 菜单组件定制
              Menu: {
                itemSelectedBg: 'linear-gradient(90deg, #1890ff, #40a9ff)',
                itemSelectedColor: '#ffffff',
              }
            }
          }}
        >
          <AntdApp>
            <App />
          </AntdApp>
        </ConfigProvider>
      </QueryClientProvider>
    </React.StrictMode>
  )
}

// 启动应用
bootstrap()
