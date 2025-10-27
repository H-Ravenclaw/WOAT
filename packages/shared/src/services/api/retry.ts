/**
 * 请求重试机制
 * 支持指数退避、最大重试次数等策略
 */

import { AxiosError, AxiosRequestConfig } from 'axios'

// ========================================
// 类型定义
// ========================================

export interface RetryConfig {
  /** 最大重试次数 */
  maxRetries?: number

  /** 初始延迟（毫秒） */
  initialDelay?: number

  /** 最大延迟（毫秒） */
  maxDelay?: number

  /** 延迟倍数（指数退避） */
  backoffFactor?: number

  /** 是否应该重试的判断函数 */
  shouldRetry?: (error: AxiosError) => boolean

  /** 重试前的回调 */
  onRetry?: (error: AxiosError, attempt: number) => void
}

// ========================================
// 默认配置
// ========================================

const DEFAULT_RETRY_CONFIG: Required<RetryConfig> = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2,
  shouldRetry: (error: AxiosError) => {
    // 只重试网络错误或 5xx 错误
    if (!error.response) {
      return true // 网络错误
    }

    const status = error.response.status
    return status >= 500 && status < 600 // 服务器错误
  },
  onRetry: (error, attempt) => {
    console.log(`🔄 Retrying request (attempt ${attempt}):`, error.config?.url)
  },
}

// ========================================
// 重试工具函数
// ========================================

/**
 * 计算重试延迟（指数退避）
 */
export function calculateRetryDelay(
  attempt: number,
  config: Required<RetryConfig>
): number {
  const delay = config.initialDelay * Math.pow(config.backoffFactor, attempt - 1)
  return Math.min(delay, config.maxDelay)
}

/**
 * 延迟函数
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 为 Axios 请求配置添加重试元数据
 */
export interface RetryableRequestConfig extends AxiosRequestConfig {
  __retryCount?: number
  __retryConfig?: RetryConfig
}

/**
 * 执行带重试的请求
 * 
 * @example
 * ```ts
 * import { retryRequest } from '@woat/shared'
 * 
 * const data = await retryRequest(
 *   () => axios.get('/api/data'),
 *   {
 *     maxRetries: 3,
 *     initialDelay: 1000,
 *   }
 * )
 * ```
 */
export async function retryRequest<T>(
  fn: () => Promise<T>,
  config: RetryConfig = {}
): Promise<T> {
  const finalConfig = { ...DEFAULT_RETRY_CONFIG, ...config }
  let lastError: Error | null = null

  for (let attempt = 1; attempt <= finalConfig.maxRetries + 1; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error

      // 检查是否应该重试
      const isAxiosError = (error as any).isAxiosError
      if (!isAxiosError || !finalConfig.shouldRetry(error as AxiosError)) {
        throw error
      }

      // 检查是否还有重试机会
      if (attempt > finalConfig.maxRetries) {
        throw error
      }

      // 执行重试回调
      finalConfig.onRetry(error as AxiosError, attempt)

      // 计算延迟并等待
      const delayMs = calculateRetryDelay(attempt, finalConfig)
      await delay(delayMs)
    }
  }

  throw lastError
}

/**
 * Axios 拦截器：自动重试
 * 
 * @example
 * ```ts
 * import axios from 'axios'
 * import { retryInterceptor } from '@woat/shared'
 * 
 * const instance = axios.create()
 * retryInterceptor(instance, {
 *   maxRetries: 3,
 *   initialDelay: 1000,
 * })
 * ```
 */
export function retryInterceptor(
  axiosInstance: any,
  defaultConfig: RetryConfig = {}
) {
  axiosInstance.interceptors.response.use(
    (response: any) => response,
    async (error: AxiosError) => {
      const config = error.config as RetryableRequestConfig

      if (!config) {
        return Promise.reject(error)
      }

      // 获取重试配置
      const retryConfig = {
        ...DEFAULT_RETRY_CONFIG,
        ...defaultConfig,
        ...config.__retryConfig,
      }

      // 初始化重试计数
      config.__retryCount = config.__retryCount || 0

      // 检查是否应该重试
      if (
        config.__retryCount >= retryConfig.maxRetries ||
        !retryConfig.shouldRetry(error)
      ) {
        return Promise.reject(error)
      }

      // 增加重试计数
      config.__retryCount++

      // 执行重试回调
      retryConfig.onRetry(error, config.__retryCount)

      // 计算延迟
      const delayMs = calculateRetryDelay(config.__retryCount, retryConfig)
      await delay(delayMs)

      // 重新发起请求
      return axiosInstance(config)
    }
  )
}

// ========================================
// 请求取消管理
// ========================================

/**
 * 请求取消管理器
 */
export class RequestCancelManager {
  private controllers = new Map<string, AbortController>()

  /**
   * 创建取消控制器
   */
  create(key: string): AbortController {
    // 如果已存在，先取消
    this.cancel(key)

    // 创建新的控制器
    const controller = new AbortController()
    this.controllers.set(key, controller)

    return controller
  }

  /**
   * 取消请求
   */
  cancel(key: string, reason?: string): void {
    const controller = this.controllers.get(key)
    if (controller) {
      controller.abort(reason)
      this.controllers.delete(key)
    }
  }

  /**
   * 取消所有请求
   */
  cancelAll(reason?: string): void {
    this.controllers.forEach(controller => {
      controller.abort(reason)
    })
    this.controllers.clear()
  }

  /**
   * 获取信号
   */
  getSignal(key: string): AbortSignal | undefined {
    return this.controllers.get(key)?.signal
  }

  /**
   * 检查是否存在
   */
  has(key: string): boolean {
    return this.controllers.has(key)
  }

  /**
   * 获取数量
   */
  get size(): number {
    return this.controllers.size
  }
}

/**
 * 全局请求取消管理器
 */
export const requestCancelManager = new RequestCancelManager()

/**
 * 为 Axios 配置添加取消功能
 * 
 * @example
 * ```ts
 * import { withCancellation } from '@woat/shared'
 * 
 * const config = withCancellation('/api/users', 'getUsers')
 * axios.get('/api/users', config)
 * 
 * // 稍后取消
 * requestCancelManager.cancel('getUsers')
 * ```
 */
export function withCancellation(
  url: string,
  key?: string
): AxiosRequestConfig {
  const requestKey = key || url
  const controller = requestCancelManager.create(requestKey)

  return {
    signal: controller.signal,
  }
}

