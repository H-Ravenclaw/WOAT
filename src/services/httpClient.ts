import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios'
import { config } from '../config'
import { ErrorHandler } from '../utils/errorHandler'
import { APP_CONSTANTS } from '../constants'

// Request/Response interceptor types
interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  timestamp: number
}

function handleResponse(data: any) {
  const { code, message: msg } = data || {};
  switch (code) {
    case 401: {
      // Clear token and redirect to login
      try {
        localStorage.removeItem('iot_access_token');
      } catch (e) {}
      window.location.replace('/login');
      return Promise.reject('');
    }
    case 404:
      return Promise.reject(data);
    default:
      return data;
  }
}

class HttpClient {
  private instance: AxiosInstance

  constructor() {
    this.instance = axios.create({
      baseURL: config.api.baseURL,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    // Request interceptor
    this.instance.interceptors.request.use(
      (config) => {
        // 不需要 token 的接口列表（登录接口等）
        const noTokenUrls = ['/core/login']
        const needsToken = !noTokenUrls.some(url => config.url?.includes(url))
        
        // 为需要认证的请求自动添加 access_token 到请求头（匹配原项目实现）
        if (needsToken) {
          const token = localStorage.getItem(APP_CONSTANTS.ACCESS_TOKEN)
          if (token) {
            config.headers[APP_CONSTANTS.ACCESS_TOKEN] = token
          }
        }

        // Add timestamp to prevent caching for GET requests
        if (config.method === 'get') {
          config.params = {
            ...config.params,
            _t: Date.now(),
          }
        }

        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    // Response interceptor
    this.instance.interceptors.response.use(
      (response) => handleResponse(response.data),
      (error: AxiosError) => {
        // Use ErrorHandler for consistent error handling
        const handledError = ErrorHandler.handleApiError(error, {
          showNotification: false,
          showMessage: true,
        })
        
        // Handle specific status codes
        if (error.response?.status === 401) {
          // Clear token and redirect to login
          localStorage.removeItem(config.auth.tokenKey)
          window.location.href = config.auth.loginUrl
          return Promise.reject(handledError)
        }

        if (response && response.data) {
          const { status } = response;
          return handleResponse({ code: status, message: error?.message });
        } else {
          let msg = error?.message || '';
          if (msg === 'Network Error') msg = '网络连接异常';
          else if (msg.includes('timeout')) msg = '接口请求超时';
          else if (msg.includes('Request failed with status code')) {
            const code = msg.slice(-3);
            msg = `后端接口[${code}]异常`;
          }
          
          console.error(msg || '后端接口异常');
          return Promise.reject(handledError)
        }
      }
    );
  }

  // HTTP methods
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.get(url, config)
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.post(url, data, config)
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.put(url, data, config)
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.delete(url, config)
  }

  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.patch(url, data, config)
  }

  // File upload with progress
  upload<T = any>(
    url: string,
    formData: FormData,
    onUploadProgress?: (progressEvent: any) => void,
    config?: AxiosRequestConfig
  ): Promise<T> {
    return this.instance.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
      onUploadProgress,
    })
  }

  // File download
  download(url: string, filename?: string, config?: AxiosRequestConfig): Promise<void> {
    return this.instance
      .get(url, {
        ...config,
        responseType: 'blob',
      })
      .then((response) => {
        const blob = new Blob([response])
        const downloadUrl = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = filename || 'download'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(downloadUrl)
      })
  }

  // Silent request (no error message)
  async silentRequest<T = any>(
    method: 'get' | 'post' | 'put' | 'delete' | 'patch',
    url: string,
    data?: any
  ): Promise<ApiResponse<T>> {
    const config = {
      headers: { 'X-Silent-Error': 'true' },
    }

    switch (method) {
      case 'get':
        return this.get(url, config)
      case 'post':
        return this.post(url, data, config)
      case 'put':
        return this.put(url, data, config)
      case 'delete':
        return this.delete(url, config)
      case 'patch':
        return this.patch(url, data, config)
      default:
        throw new Error(`Unsupported method: ${method}`)
    }
  }
}

export const httpClient = new HttpClient()
export default httpClient
