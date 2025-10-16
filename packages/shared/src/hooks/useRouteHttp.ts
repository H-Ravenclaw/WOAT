import { useLocation } from 'react-router-dom'
import { apiClient } from '../services/api/client'

// 按当前路由 pathname 自动注入请求标识
export function useRouteHttp() {
  const { pathname } = useLocation()

  return {
    get: <T = any>(url: string, config: any = {}) =>
      apiClient.get<T>(url, { ...config }),
    post: <T = any>(url: string, data?: any, config: any = {}) =>
      apiClient.post<T>(url, data, { ...config }),
    put: <T = any>(url: string, data?: any, config: any = {}) =>
      apiClient.put<T>(url, data, { ...config }),
    patch: <T = any>(url: string, data?: any, config: any = {}) =>
      apiClient.patch<T>(url, data, { ...config }),
    delete: <T = any>(url: string, config: any = {}) =>
      apiClient.delete<T>(url, { ...config }),
    // 路径信息，可用于调试或日志
    currentPath: pathname,
  }
}