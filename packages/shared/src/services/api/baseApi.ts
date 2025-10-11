/**
 * 基础API客户端
 * 设计模式：单例模式 + 拦截器模式
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { message } from 'antd'
import type { ApiResponse } from '../../types'

// ===================================
// API客户端类
// ===================================

export class BaseApi {
  private instance: AxiosInstance
  private baseURL: string

  constructor(baseURL: string = '/api') {
    this.baseURL = baseURL
    this.instance = this.createInstance()
    this.setupInterceptors()
  }

  // ===================================
  // 创建axios实例
  // ===================================

  private createInstance(): AxiosInstance {
    return axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      withCredentials: true, // 👈 关键：确保包含Cookie
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'x-requested-with': 'XMLHttpRequest'
      }
    })
  }

  // ===================================
  // 设置拦截器
  // ===================================

  private setupInterceptors(): void {
    // 请求拦截器
    this.instance.interceptors.request.use(
      (config) => {
        // Cookie认证模式，不需要手动添加token header
        // Cookie会自动通过withCredentials传递

        // 记录请求日志
        console.log(`🚀 API请求: ${config.method?.toUpperCase()} ${config.url}`, {
          params: config.params,
          data: config.data,
          withCredentials: config.withCredentials
        })

        return config
      },
      (error) => {
        console.error('❌ API请求错误:', error)
        return Promise.reject(error)
      }
    )

    // 响应拦截器
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        const { data, config } = response

        // 记录原始响应日志
        console.log(`✅ API原始响应: ${config.method?.toUpperCase()} ${config.url}`, data)

        // 智能判断响应格式
        if (data && typeof data === 'object' && 'code' in data) {
          // 格式1: {code: 200, message: "xx", data: {...}}
          if (data.code !== 200) {
            message.error(data.message || '请求失败')
            return Promise.reject(new Error(data.message || '请求失败'))
          }
          console.log(`📋 标准格式响应，返回data字段:`, data.data)
          // 包装为标准格式返回
          response.data = {
            code: 200,
            message: data.message || 'success',
            success: true,
            data: data.data
          }
        } else {
          // 格式2: 直接返回数据数组或对象
          console.log(`📋 直接数据格式响应:`, data)
          // 包装为标准格式返回
          response.data = {
            code: 200,
            message: 'success',
            success: true,
            data: data
          }
        }

        return response
      },
      (error) => {
        console.error('❌ API响应错误:', error)

        // 处理HTTP错误
        if (error.response) {
          const { status, data } = error.response
          
          switch (status) {
            case 401:
              message.error('登录已过期，请重新登录')
              // 清除token并跳转到登录页
              localStorage.removeItem('access_token')
              window.location.href = '/login'
              break
            case 403:
              message.error('没有访问权限')
              break
            case 404:
              message.error('请求的资源不存在')
              break
            case 500:
              message.error('服务器内部错误')
              break
            default:
              message.error(data?.message || `请求失败 (${status})`)
          }
        } else if (error.request) {
          message.error('网络连接失败，请检查网络')
        } else {
          message.error('请求配置错误')
        }

        return Promise.reject(error)
      }
    )
  }

  // ===================================
  // HTTP方法封装
  // ===================================

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.instance.get<ApiResponse<T>>(url, config)
    console.log("🔍 baseApi.get 返回数据:", response.data)
    return response.data
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.instance.post<ApiResponse<T>>(url, data, config)
    return response.data
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.instance.put<ApiResponse<T>>(url, data, config)
    return response.data
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.instance.delete<ApiResponse<T>>(url, config)
    return response.data
  }

  // ===================================
  // 文件上传
  // ===================================

  async upload<T = any>(url: string, file: File, onProgress?: (percent: number) => void): Promise<ApiResponse<T>> {
    const formData = new FormData()
    formData.append('file', file)

    const response = await this.instance.post<ApiResponse<T>>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(percent)
        }
      }
    })

    return response.data
  }

  // ===================================
  // 文件下载
  // ===================================

  async download(url: string, filename?: string): Promise<void> {
    const response = await this.instance.get(url, {
      responseType: 'blob'
    })

    const blob = new Blob([response.data])
    const downloadUrl = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = downloadUrl
    a.download = filename || 'download'
    a.click()
    window.URL.revokeObjectURL(downloadUrl)
  }
}

// ===================================
// 默认实例
// ===================================

export const apiClient = new BaseApi()
export default apiClient
