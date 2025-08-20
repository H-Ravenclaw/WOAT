import { useLocation } from 'react-router-dom'
import httpClient, { cancelGroup } from '@shared/core/http'

// 最小实现：按当前路由 pathname 自动注入 groupKey
export function useRouteHttp() {
  const { pathname } = useLocation()

  return {
    get: <T = any>(url: string, config: any = {}) =>
      httpClient.get<T>(url, { ...config, groupKey: pathname }),
    post: <T = any>(url: string, data?: any, config: any = {}) =>
      httpClient.post<T>(url, data, { ...config, groupKey: pathname }),
    put: <T = any>(url: string, data?: any, config: any = {}) =>
      httpClient.put<T>(url, data, { ...config, groupKey: pathname }),
    patch: <T = any>(url: string, data?: any, config: any = {}) =>
      httpClient.patch<T>(url, data, { ...config, groupKey: pathname }),
    delete: <T = any>(url: string, config: any = {}) =>
      httpClient.delete<T>(url, { ...config, groupKey: pathname }),
    cancelCurrentGroup: () => cancelGroup(pathname),
  }
}

export default useRouteHttp
