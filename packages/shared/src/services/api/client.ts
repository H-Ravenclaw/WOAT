/**
 * API客户端 - 基于axios的封装
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { config } from '../../utils/config'
import { message } from 'antd'
import { ApiResponse, ApiError, ApiConfig } from '../../types'
import { StorageKeys, HttpStatus } from '../../constants'
import { setupInterceptors } from './interceptors'

// ========================================
// API客户端类
// ========================================

class ApiClient {
  private instance: AxiosInstance
  private baseURL: string
  
  constructor(config?: ApiConfig) {
    this.baseURL = config?.baseURL || '/api'
    
    // 创建axios实例
    this.instance = axios.create({
      baseURL: this.baseURL,
      timeout: config?.timeout || 20000,
      withCredentials: config?.withCredentials ?? true,
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...config?.headers
      }
    })
    
    // 设置拦截器
    setupInterceptors(this.instance)
  }
  
  // ========================================
  // 基础请求方法
  // ========================================
  
  /**
   * GET请求
   */
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.instance.get<ApiResponse<T>>(url, config)
      return this.handleResponse(response)
    } catch (error) {
      throw this.handleError(error)
    }
  }
  
  /**
   * POST请求
   */
  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.instance.post<ApiResponse<T>>(url, data, config)
      return this.handleResponse(response)
    } catch (error) {
      throw this.handleError(error)
    }
  }
  
  /**
   * PUT请求
   */
  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.instance.put<ApiResponse<T>>(url, data, config)
      return this.handleResponse(response)
    } catch (error) {
      throw this.handleError(error)
    }
  }
  
  /**
   * DELETE请求
   */
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.instance.delete<ApiResponse<T>>(url, config)
      return this.handleResponse(response)
    } catch (error) {
      throw this.handleError(error)
    }
  }
  
  /**
   * PATCH请求
   */
  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.instance.patch<ApiResponse<T>>(url, data, config)
      return this.handleResponse(response)
    } catch (error) {
      throw this.handleError(error)
    }
  }
  
  // ========================================
  // 文件上传
  // ========================================
  
  /**
   * 上传文件
   */
  async upload<T = any>(url: string, file: File | Blob, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const formData = new FormData()
    formData.append('file', file)
    
    return this.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers
      }
    })
  }
  
  /**
   * 批量上传文件
   */
  async uploadMultiple<T = any>(url: string, files: (File | Blob)[], config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const formData = new FormData()
    files.forEach((file, index) => {
      formData.append(`files[${index}]`, file)
    })
    
    return this.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers
      }
    })
  }
  
  // ========================================
  // 文件下载
  // ========================================
  
  /**
   * 下载文件
   */
  async download(url: string, fileName?: string, config?: AxiosRequestConfig): Promise<void> {
    try {
      const response = await this.instance.get(url, {
        ...config,
        responseType: 'blob'
      })
      
      // 创建下载链接
      const blob = new Blob([response.data])
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = fileName || this.getFileNameFromResponse(response) || 'download'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      throw this.handleError(error)
    }
  }
  
  // ========================================
  // 响应处理
  // ========================================
  
  /**
   * 处理响应
   */
  private handleResponse<T>(response: AxiosResponse<ApiResponse<T>>): ApiResponse<T> {
    const data = response.data
    
    // 兼容不同的响应格式
    if (data.code === undefined && data.success !== undefined) {
      // 处理只有success字段的情况
      data.code = data.success ? HttpStatus.SUCCESS : HttpStatus.INTERNAL_ERROR
    }
    
    // 处理成功响应
    if (data.code === HttpStatus.SUCCESS || data.success) {
      return {
        ...data,
        success: true,
        code: data.code || HttpStatus.SUCCESS
      }
    }
    
    // 处理业务错误
    const errorMessage = data.message || '请求失败'
    message.error(errorMessage)
    throw new ApiError(errorMessage, data.code)
  }
  
  /**
   * 处理错误
   */
  private handleError(error: any): ApiError {
    // 如果已经是 ApiError，直接返回
    if (error instanceof ApiError) {
      return error
    }
    
    // 处理拦截器返回的 AppError
    if (error && error.name && (
      error.name === 'PermissionError' || 
      error.name === 'BusinessError' || 
      error.name === 'NetworkError' ||
      error.name === 'AppError'
    )) {
      return new ApiError(error.message, error.context?.code || 0, error.context?.data)
    }
    
    if (axios.isAxiosError(error)) {
      const { response, message: errorMessage } = error
      
      if (response) {
        const { status, data } = response
        
        // 处理特定状态码（401 由拦截器处理）
        switch (status) {
          case HttpStatus.FORBIDDEN:
            return new ApiError('没有权限访问该资源', status)
            
          case HttpStatus.NOT_FOUND:
            return new ApiError('请求的资源不存在', status)
            
          default:
            return new ApiError(
              data?.message || `请求失败 (${status})`,
              status,
              data
            )
        }
      }
      
      // 网络错误
      if (errorMessage === 'Network Error') {
        return new ApiError('网络连接异常，请检查网络', 0)
      }
      
      // 超时错误
      if (errorMessage.includes('timeout')) {
        return new ApiError('请求超时，请稍后重试', 0)
      }
      
      return new ApiError(errorMessage || '请求失败', 0)
    }
    
    return new ApiError('未知错误', 0)
  }
  
  /**
   * 从响应头获取文件名
   */
  private getFileNameFromResponse(response: AxiosResponse): string | null {
    const contentDisposition = response.headers['content-disposition']
    if (!contentDisposition) return null
    
    const fileNameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
    if (fileNameMatch && fileNameMatch[1]) {
      let fileName = fileNameMatch[1].replace(/['"]/g, '')
      // 解码中文文件名
      try {
        fileName = decodeURIComponent(fileName)
      } catch (e) {
        // 解码失败，使用原始文件名
      }
      return fileName
    }
    
    return null
  }
  
  // ========================================
  // 实例管理
  // ========================================
  
  /**
   * 获取axios实例
   */
  getAxiosInstance(): AxiosInstance {
    return this.instance
  }
  
  /**
   * 设置基础URL
   */
  setBaseURL(baseURL: string): void {
    this.baseURL = baseURL
    this.instance.defaults.baseURL = baseURL
  }
  
  /**
   * 设置认证Token
   */
  setAuthToken(token: string): void {
    this.instance.defaults.headers.common['Authorization'] = `Bearer ${token}`
    // 兼容demo项目的token格式
    this.instance.defaults.headers.common['access_token'] = token
  }
  
  /**
   * 清除认证Token
   */
  clearAuthToken(): void {
    delete this.instance.defaults.headers.common['Authorization']
    delete this.instance.defaults.headers.common['access_token']
  }
}

// ========================================
// 导出默认实例
// ========================================

// 获取环境变量（兼容 Vite）
const getBaseURL = (): string => {
  let baseURL: string | undefined
  
  // Vite 环境变量
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    baseURL = (import.meta as any).env.VITE_API_BASE_URL
  }
  // Create React App 环境变量（兼容）
  else if (typeof process !== 'undefined' && process.env) {
    baseURL = process.env.REACT_APP_API_BASE_URL
  }
  
  // 如果未配置环境变量，抛出错误
  if (!baseURL) {
    throw new Error('❌ VITE_API_BASE_URL 环境变量未配置')
  }
  
  return baseURL
}

export const apiClient = new ApiClient({
  baseURL: getBaseURL()
})

export default apiClient
