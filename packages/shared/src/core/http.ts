import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios'
import { config } from '../config'
import { logger } from './logger'

// ---- Request group cancel management ----
type RequestConfig = AxiosRequestConfig & {
  groupKey?: string
  silent?: boolean
}

const pendingMap = new Map<string, Set<AbortController>>()

function addPending(groupKey?: string) {
  if (!groupKey || typeof AbortController === 'undefined') return undefined
  const controller = new AbortController()
  let set = pendingMap.get(groupKey)
  if (!set) {
    set = new Set<AbortController>()
    pendingMap.set(groupKey, set)
  }
  set.add(controller)
  return controller
}

function removePending(groupKey?: string, controller?: AbortController) {
  if (!groupKey || !controller) return
  const set = pendingMap.get(groupKey)
  if (set) {
    set.delete(controller)
    if (set.size === 0) pendingMap.delete(groupKey)
  }
}

export function cancelGroup(groupKey?: string) {
  if (!groupKey) return
  const set = pendingMap.get(groupKey)
  if (!set) return
  set.forEach((c) => {
    try { c.abort() } catch (_e) { /* ignore abort errors */ }
  })
  pendingMap.delete(groupKey)
}

function handleResponse(data: any) {
  const { code, message } = data || {};
  switch (code) {
    case 401: {
      const base = config.auth.loginUrl
      const loginPath = new URL(base, window.location.origin).pathname
      if (window.location.pathname === loginPath) {
        return Promise.reject('')
      }
      window.location.replace(base)
      return Promise.reject('')
    }
    case 404:
      return Promise.reject(data);
    case 200:
      // 自动提取 { code, data } 结构中的 data 部分
      if (data && typeof data === 'object' && 'code' in data && 'data' in data) {
        return data.data;
      }
      return data;
    default:
      return Promise.reject({ message })
  }
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  // Escape cookie name safely for regex: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions#escaping
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = document.cookie.match(new RegExp('(?:^|; )' + escaped + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : null
}

class HttpClient {
  private instance: AxiosInstance

  constructor() {
    const isMsw = (import.meta as any).env?.VITE_ENABLE_MSW === 'true'
    this.instance = axios.create({
      baseURL: isMsw ? '' : config.api.baseURL,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      withCredentials: true, // send and receive cookies for session-based auth
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // Request interceptor
    this.instance.interceptors.request.use(
      (config) => {
        // CSRF: Double Submit Cookie - read XSRF-TOKEN cookie and send X-XSRF-TOKEN header
        try {
          const method = (config.method || 'get').toUpperCase()
          const unsafe = method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS'
          if (unsafe) {
            const xsrf = getCookie('XSRF-TOKEN')
            if (xsrf) {
              if (!config.headers) config.headers = {} as any
              ;(config.headers as any)['X-XSRF-TOKEN'] = xsrf
            }
          }
        } catch (_e) { /* ignore csrf header injection errors */ }
        // 导出接口不超时（对齐 react-app 行为）
        if (config.url === '/iot/collectData/export') (config as any).timeout = 0

        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    // Response interceptor
    this.instance.interceptors.response.use(
      (response) => {
        return handleResponse(response.data)
      },
      (error: AxiosError) => {
        // Handle specific status codes
        if (error.response?.status === 401) {
          const base = config.auth.loginUrl
          const loginPath = new URL(base, window.location.origin).pathname
          if (window.location.pathname === loginPath) {
            return Promise.reject(error)
          }
          window.location.replace(base)
          return Promise.reject(error)
        }

        // Handle other error responses
        if (error.response && (error.response as any).data) {
          const { status } = error.response;
          return handleResponse({ code: status, message: (error as any)?.message });
        } else {
          let msg = (error as any)?.message || '';
          if (msg === 'Network Error') msg = '网络连接异常';
          else if (msg.includes('timeout')) msg = '接口请求超时';
          else if (msg.includes('Request failed with status code')) {
            const code = msg.slice(-3);
            msg = `后端接口[${code}]异常`;
          }
          
          logger.error(msg || '后端接口异常');
          return Promise.reject(error)
        }
      }
    );
  }

  // HTTP methods
  get<T = any>(url: string, cfg?: RequestConfig): Promise<T> {
    const { groupKey, ...rest } = cfg || {}
    const controller = addPending(groupKey)
    const finalCfg: RequestConfig = { ...(rest || {}) }
    if (controller) (finalCfg as any).signal = controller.signal
    const p = this.instance.get(url, finalCfg)
    if (controller && groupKey) {
      const fn = (p as any).finally
      if (typeof fn === 'function') fn.call(p, () => removePending(groupKey, controller))
    }
    return p as any
  }

  post<T = any>(url: string, data?: any, cfg?: RequestConfig): Promise<T> {
    const { groupKey, ...rest } = cfg || {}
    const controller = addPending(groupKey)
    const finalCfg: RequestConfig = { ...(rest || {}) }
    if (controller) (finalCfg as any).signal = controller.signal
    const p = this.instance.post(url, data, finalCfg)
    if (controller && groupKey) {
      const fn = (p as any).finally
      if (typeof fn === 'function') fn.call(p, () => removePending(groupKey, controller))
    }
    return p as any
  }

  put<T = any>(url: string, data?: any, cfg?: RequestConfig): Promise<T> {
    const { groupKey, ...rest } = cfg || {}
    const controller = addPending(groupKey)
    const finalCfg: RequestConfig = { ...(rest || {}) }
    if (controller) (finalCfg as any).signal = controller.signal
    const p = this.instance.put(url, data, finalCfg)
    if (controller && groupKey) {
      const fn = (p as any).finally
      if (typeof fn === 'function') fn.call(p, () => removePending(groupKey, controller))
    }
    return p as any
  }

  delete<T = any>(url: string, cfg?: RequestConfig): Promise<T> {
    const { groupKey, ...rest } = cfg || {}
    const controller = addPending(groupKey)
    const finalCfg: RequestConfig = { ...(rest || {}) }
    if (controller) (finalCfg as any).signal = controller.signal
    const p = this.instance.delete(url, finalCfg)
    if (controller && groupKey) {
      const fn = (p as any).finally
      if (typeof fn === 'function') fn.call(p, () => removePending(groupKey, controller))
    }
    return p as any
  }

  patch<T = any>(url: string, data?: any, cfg?: RequestConfig): Promise<T> {
    const { groupKey, ...rest } = cfg || {}
    const controller = addPending(groupKey)
    const finalCfg: RequestConfig = { ...(rest || {}) }
    if (controller) (finalCfg as any).signal = controller.signal
    const p = this.instance.patch(url, data, finalCfg)
    if (controller && groupKey) {
      const fn = (p as any).finally
      if (typeof fn === 'function') fn.call(p, () => removePending(groupKey, controller))
    }
    return p as any
  }

}

export const httpClient = new HttpClient()
export default httpClient
