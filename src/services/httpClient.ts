import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { message } from 'antd'
import config from '@/config/env'

// Request/Response interceptor types
interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  timestamp: number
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
        // Add auth token
        const token = localStorage.getItem(config.auth.tokenKey)
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }

        // Add timestamp to prevent caching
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
      (response: AxiosResponse<ApiResponse>) => {
        const { data } = response

        // Handle business logic errors
        if (data.code !== 200) {
          const errorMessage = data.message || '请求失败'
          
          // Show error message for non-silent requests
          if (!response.config.headers?.['X-Silent-Error']) {
            message.error(errorMessage)
          }
          
          return Promise.reject(new Error(errorMessage))
        }

        return data
      },
      (error) => {
        // Handle HTTP errors
        if (error.response) {
          const { status, data } = error.response
          
          switch (status) {
            case 401:
              // Unauthorized - redirect to login
              localStorage.removeItem(config.auth.tokenKey)
              window.location.href = config.auth.loginUrl
              break
              
            case 403:
              message.error('权限不足')
              break
              
            case 404:
              message.error('请求的资源不存在')
              break
              
            case 500:
              message.error('服务器内部错误')
              break
              
            default:
              message.error(data?.message || '请求失败')
          }
        } else if (error.request) {
          // Network error
          message.error('网络连接失败，请检查网络设置')
        } else {
          // Other errors
          message.error(error.message || '未知错误')
        }

        return Promise.reject(error)
      }
    )
  }

  // GET request
  async get<T = any>(url: string, params?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.get(url, { params, ...config })
  }

  // POST request
  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.post(url, data, config)
  }

  // PUT request
  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.put(url, data, config)
  }

  // DELETE request
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.delete(url, config)
  }

  // PATCH request
  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.patch(url, data, config)
  }

  // Upload file
  async upload<T = any>(url: string, file: File, onProgress?: (progress: number) => void): Promise<ApiResponse<T>> {
    const formData = new FormData()
    formData.append('file', file)

    return this.instance.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      },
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
        return this.get(url, data, config)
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
