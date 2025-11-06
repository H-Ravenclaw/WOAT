/**
 * Axios拦截器配置
 * 支持 Cookie 会话模式和跨应用跳转
 * 集成统一错误处理服务
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { message } from 'antd'
import { StorageKeys } from '../../constants'
import { getLoginUrl } from '../../utils/config'
import { 
  errorService, 
  NetworkError, 
  PermissionError, 
  BusinessError, 
  AppError 
} from '../error'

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
        return Promise.reject(error)
      }
      
      // 创建错误对象
      let appError: AppError
      
      // 网络错误
      if (!error.response) {
        appError = new NetworkError('网络连接异常，请检查您的网络设置')
        errorService.handle(appError, { showConsole: true })
        return Promise.reject(appError)
      }
      
      const { status, data } = error.response
      
      // 根据状态码创建对应的错误对象并处理
      switch (status) {
        case 401: {
          const currentPath = window.location.pathname
          
          // 避免在登录页或公开路由重定向
          if (currentPath.includes('/login') || currentPath === '/' || currentPath.startsWith('/sdf')) {
            return Promise.reject(new PermissionError('未授权', 401))
          }
          
          // 清除本地认证数据
          localStorage.removeItem(StorageKeys.ACCESS_TOKEN)
          localStorage.removeItem(StorageKeys.USER_INFO)
          localStorage.removeItem('portal-auth-storage')
          localStorage.removeItem('admin-auth-storage')
          
          // 跳转到登录页
          const loginUrl = getLoginUrl()
          console.warn('🚪 会话已过期，跳转到登录页')
          window.location.replace(loginUrl)
          
          return Promise.reject(new PermissionError('登录已过期，请重新登录', 401))
        }
          
        case 403:
          appError = new PermissionError(data?.message || '没有权限访问该资源', 403)
          errorService.handle(appError, { showConsole: true })
          return Promise.reject(appError)
          
        case 404:
          appError = new BusinessError(data?.message || '请求的资源不存在', 404, data)
          errorService.handle(appError, { showConsole: true })
          return Promise.reject(appError)
          
        case 500:
          appError = new BusinessError(data?.message || '服务器内部错误', 500, data)
          errorService.handle(appError, { showConsole: true })
          return Promise.reject(appError)
          
        case 503:
          appError = new NetworkError('服务暂时不可用，请稍后重试')
          errorService.handle(appError, { 
            showConsole: true,
            retry: () => instance.request(error.config),
          })
          return Promise.reject(appError)
          
        default:
          appError = new BusinessError(
            data?.message || `请求失败 (${status})`,
            status,
            data
          )
          errorService.handle(appError, { showConsole: true })
          return Promise.reject(appError)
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
