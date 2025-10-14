/**
 * Axios拦截器配置
 * 支持 Cookie 会话模式和跨应用跳转
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { message } from 'antd'
import { StorageKeys } from '../../constants'
import { getLoginUrl, isAdminApp } from '../../utils/config'

// ========================================
// 请求拦截器
// ========================================

const setupRequestInterceptor = (instance: AxiosInstance) => {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Cookie 模式：浏览器自动携带 Cookie，无需手动添加 Token
      // 但为了兼容性，仍然支持 Token 模式
      const token = localStorage.getItem(StorageKeys.ACCESS_TOKEN)
      if (token) {
        // 标准Bearer认证
        config.headers['Authorization'] = `Bearer ${token}`
        // 兼容demo项目的认证方式
        config.headers['access_token'] = token
      }
      
      // 添加时间戳，防止缓存
      if (config.method === 'get') {
        config.params = {
          ...config.params,
          _t: Date.now()
        }
      }
      
      return config
    },
    (error: AxiosError) => {
      console.error('❌ 请求拦截器错误:', error)
      return Promise.reject(error)
    }
  )
}

// ========================================
// 响应拦截器
// ========================================

const setupResponseInterceptor = (instance: AxiosInstance) => {
  instance.interceptors.response.use(
    (response) => {
      // 直接返回响应，让client处理
      return response
    },
    (error: any) => {
      // 取消请求的错误不需要处理
      if (axios.isCancel(error)) {
        console.log('ℹ️ 请求已取消:', error.message)
        return Promise.reject(error)
      }
      
      // 网络错误
      if (!error.response) {
        message.error('网络连接异常，请检查网络')
        return Promise.reject(error)
      }
      
      const { status, data } = error.response
      
      // 根据状态码处理
      switch (status) {
        case 401: {
          // 清除认证信息
          localStorage.removeItem(StorageKeys.ACCESS_TOKEN)
          localStorage.removeItem(StorageKeys.USER_INFO)
          
          // 获取登录页面 URL
          const loginUrl = getLoginUrl()
          const currentPath = window.location.pathname
          
          // 🔥 增强保护：避免在登录页面或公开路由的无限重定向
          if (currentPath.includes('/login') || currentPath === '/' || currentPath.startsWith('/sdf')) {
            console.warn('⚠️ 在公开路由收到401响应，这是正常现象，跳过重定向:', currentPath)
            break
          }
          
          // 判断是否为 Admin 应用
          const isAdmin = isAdminApp()
          
          if (isAdmin) {
            // Admin 应用：跳转到 Portal 登录页
            console.warn('🚪 Admin 会话已过期，跳转到 Portal 登录页')
            message.error('登录已过期，请重新登录')
            setTimeout(() => {
              window.location.replace(loginUrl)
            }, 100)
          } else {
            // Portal 应用：跳转到自己的登录页
            console.warn('🚪 Portal 会话已过期，跳转到登录页')
            message.error('登录已过期，请重新登录')
            setTimeout(() => {
              window.location.replace(loginUrl)
            }, 100)
          }
          break
        }
          
        case 403:
          message.error('没有权限访问该资源')
          break
          
        case 404:
          message.error('请求的资源不存在')
          break
          
        case 500:
          message.error(data?.message || '服务器内部错误')
          break
          
        case 503:
          message.error('服务暂时不可用，请稍后重试')
          break
          
        default:
          if (data?.message) {
            message.error(data.message)
          } else {
            message.error(`请求失败 (${status})`)
          }
      }
      
      return Promise.reject(error)
    }
  )
}

// ========================================
// 导出设置函数
// ========================================

export const setupInterceptors = (instance: AxiosInstance) => {
  setupRequestInterceptor(instance)
  setupResponseInterceptor(instance)
}
