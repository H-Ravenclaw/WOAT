/**
 * 错误处理服务
 * 统一的错误分类、处理和上报机制
 */

import { message } from 'antd'

// ========================================
// 错误类型定义
// ========================================

/**
 * 错误严重级别
 */
export enum ErrorLevel {
  /** 信息提示 */
  INFO = 'info',
  /** 警告 */
  WARNING = 'warning',
  /** 错误 */
  ERROR = 'error',
  /** 致命错误 */
  FATAL = 'fatal',
}

/**
 * 错误分类
 */
export enum ErrorCategory {
  /** 网络错误 */
  NETWORK = 'network',
  /** 业务错误 */
  BUSINESS = 'business',
  /** 权限错误 */
  PERMISSION = 'permission',
  /** 验证错误 */
  VALIDATION = 'validation',
  /** 系统错误 */
  SYSTEM = 'system',
  /** 未知错误 */
  UNKNOWN = 'unknown',
}

/**
 * 应用错误基类
 */
export class AppError extends Error {
  /** 错误代码 */
  code: number | string

  /** 错误分类 */
  category: ErrorCategory

  /** 错误级别 */
  level: ErrorLevel

  /** 是否可恢复 */
  recoverable: boolean

  /** 原始错误 */
  originalError?: Error

  /** 额外数据 */
  data?: any

  /** 时间戳 */
  timestamp: number

  constructor(
    message: string,
    options: {
      code?: number | string
      category?: ErrorCategory
      level?: ErrorLevel
      recoverable?: boolean
      originalError?: Error
      data?: any
    } = {}
  ) {
    super(message)
    this.name = 'AppError'
    this.code = options.code || 'UNKNOWN_ERROR'
    this.category = options.category || ErrorCategory.UNKNOWN
    this.level = options.level || ErrorLevel.ERROR
    this.recoverable = options.recoverable ?? true
    this.originalError = options.originalError
    this.data = options.data
    this.timestamp = Date.now()

    // 保持正确的原型链
    Object.setPrototypeOf(this, AppError.prototype)
  }

  /**
   * 转换为 JSON
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      category: this.category,
      level: this.level,
      recoverable: this.recoverable,
      data: this.data,
      timestamp: this.timestamp,
      stack: this.stack,
    }
  }
}

/**
 * 网络错误
 */
export class NetworkError extends AppError {
  constructor(message: string, originalError?: Error) {
    super(message, {
      code: 'NETWORK_ERROR',
      category: ErrorCategory.NETWORK,
      level: ErrorLevel.WARNING,
      recoverable: true,
      originalError,
    })
    this.name = 'NetworkError'
  }
}

/**
 * 业务错误
 */
export class BusinessError extends AppError {
  constructor(message: string, code?: number | string, data?: any) {
    super(message, {
      code: code || 'BUSINESS_ERROR',
      category: ErrorCategory.BUSINESS,
      level: ErrorLevel.WARNING,
      recoverable: true,
      data,
    })
    this.name = 'BusinessError'
  }
}

/**
 * 权限错误
 */
export class PermissionError extends AppError {
  constructor(message = '您没有权限执行此操作', code?: number | string) {
    super(message, {
      code: code || 403,
      category: ErrorCategory.PERMISSION,
      level: ErrorLevel.WARNING,
      recoverable: false,
    })
    this.name = 'PermissionError'
  }
}

/**
 * 验证错误
 */
export class ValidationError extends AppError {
  fields?: Record<string, string[]>

  constructor(message: string, fields?: Record<string, string[]>) {
    super(message, {
      code: 'VALIDATION_ERROR',
      category: ErrorCategory.VALIDATION,
      level: ErrorLevel.WARNING,
      recoverable: true,
      data: { fields },
    })
    this.name = 'ValidationError'
    this.fields = fields
  }
}

/**
 * 配置错误
 * 当应用配置缺失或不正确时抛出
 */
export class ConfigError extends AppError {
  constructor(message: string, code?: string | number, originalError?: Error | unknown) {
    super(message, {
      code: code || 'CONFIG_ERROR',
      category: ErrorCategory.SYSTEM,
      level: ErrorLevel.FATAL,
      recoverable: false,
      originalError: originalError instanceof Error ? originalError : undefined,
      data: originalError,
    })
    this.name = 'ConfigError'
    Object.setPrototypeOf(this, ConfigError.prototype)
  }
}

// ========================================
// 错误处理器接口
// ========================================

export interface ErrorHandler {
  /**
   * 处理错误
   */
  handle(error: Error | AppError): void

  /**
   * 是否可以处理该错误
   */
  canHandle?(error: Error | AppError): boolean
}

// ========================================
// 默认错误处理器
// ========================================

/**
 * 消息提示处理器
 */
export class MessageErrorHandler implements ErrorHandler {
  handle(error: Error | AppError): void {
    const appError = error instanceof AppError ? error : new AppError(error.message, {
      originalError: error,
    })

    const userMessage = this.getUserFriendlyMessage(appError)

    switch (appError.level) {
      case ErrorLevel.INFO:
        message.info(userMessage)
        break
      case ErrorLevel.WARNING:
        message.warning(userMessage)
        break
      case ErrorLevel.ERROR:
      case ErrorLevel.FATAL:
        message.error(userMessage)
        break
    }
  }

  /**
   * 获取用户友好的错误消息
   */
  private getUserFriendlyMessage(error: AppError): string {
    switch (error.category) {
      case ErrorCategory.NETWORK:
        return '网络连接异常，请检查您的网络设置'
      case ErrorCategory.PERMISSION:
        return error.message || '您没有权限执行此操作'
      case ErrorCategory.VALIDATION:
        return error.message || '输入的数据格式不正确'
      case ErrorCategory.BUSINESS:
        return error.message || '操作失败，请稍后重试'
      case ErrorCategory.SYSTEM:
        return '系统繁忙，请稍后重试'
      default:
        return error.message || '操作失败'
    }
  }
}

/**
 * 控制台日志处理器
 */
export class ConsoleErrorHandler implements ErrorHandler {
  handle(error: Error | AppError): void {
    const appError = error instanceof AppError ? error : new AppError(error.message, {
      originalError: error,
    })

    const logData = {
      message: appError.message,
      code: appError.code,
      category: appError.category,
      level: appError.level,
      stack: appError.stack,
      data: appError.data,
      timestamp: new Date(appError.timestamp).toISOString(),
    }

    switch (appError.level) {
      case ErrorLevel.FATAL:
      case ErrorLevel.ERROR:
        console.error('❌ Error:', logData)
        break
      case ErrorLevel.WARNING:
        console.warn('⚠️ Warning:', logData)
        break
      case ErrorLevel.INFO:
        console.info('ℹ️ Info:', logData)
        break
    }
  }
}

/**
 * 错误上报处理器（占位，实际项目中对接 Sentry 等）
 */
export class ReportErrorHandler implements ErrorHandler {
  private reportUrl?: string

  constructor(reportUrl?: string) {
    this.reportUrl = reportUrl
  }

  canHandle(error: Error | AppError): boolean {
    // 只上报严重错误
    if (error instanceof AppError) {
      return error.level === ErrorLevel.ERROR || error.level === ErrorLevel.FATAL
    }
    return true
  }

  handle(error: Error | AppError): void {
    const appError = error instanceof AppError ? error : new AppError(error.message, {
      originalError: error,
    })

    // TODO: 实际项目中对接错误上报服务（如 Sentry）
    if (this.reportUrl) {
      console.info('📊 Error reported to:', this.reportUrl, appError.toJSON())
    }
  }
}

// ========================================
// 错误服务
// ========================================

export interface ErrorHandlerOptions {
  showMessage?: boolean
  showConsole?: boolean
  report?: boolean
  retry?: () => Promise<any> | void
  onRetry?: () => void
  onCancel?: () => void
}

/**
 * 错误服务类
 */
class ErrorService {
  private handlers: ErrorHandler[] = []
  private errorCount: Map<string, number> = new Map()
  private retryAttempts: Map<string, number> = new Map()
  private maxRetries = 3

  constructor() {
    // 注册默认处理器
    this.registerHandler(new MessageErrorHandler())
    this.registerHandler(new ConsoleErrorHandler())
    
    // 设置全局错误处理器
    this.setupGlobalHandlers()
  }

  /**
   * 设置全局错误处理器
   */
  private setupGlobalHandlers(): void {
    // 捕获未处理的 Promise 错误
    if (typeof window !== 'undefined') {
      window.addEventListener('unhandledrejection', (event) => {
        console.error('❌ 未处理的 Promise 错误:', event.reason)
        this.handle(event.reason instanceof Error ? event.reason : new Error(String(event.reason)))
        event.preventDefault()
      })

      // 捕获全局 JavaScript 错误
      window.addEventListener('error', (event) => {
        console.error('❌ 全局错误:', event.error)
        if (event.error) {
          this.handle(event.error)
        }
        event.preventDefault()
      })
    }
  }

  /**
   * 注册错误处理器
   */
  registerHandler(handler: ErrorHandler): void {
    this.handlers.push(handler)
  }

  /**
   * 移除错误处理器
   */
  unregisterHandler(handler: ErrorHandler): void {
    const index = this.handlers.indexOf(handler)
    if (index > -1) {
      this.handlers.splice(index, 1)
    }
  }

  /**
   * 处理错误（增强版）
   */
  handle(error: Error | AppError, options?: ErrorHandlerOptions): void {
    const appError = this.normalizeError(error)
    
    // 记录错误次数
    const errorKey = `${appError.code}-${appError.message}`
    const count = this.errorCount.get(errorKey) || 0
    this.errorCount.set(errorKey, count + 1)

    // 触发所有处理器
    for (const handler of this.handlers) {
      try {
        if (!handler.canHandle || handler.canHandle(appError)) {
          // 根据选项控制处理器的行为
          if (options?.showMessage === false && handler instanceof MessageErrorHandler) {
            continue
          }
          if (options?.showConsole === false && handler instanceof ConsoleErrorHandler) {
            continue
          }
          handler.handle(appError)
        }
      } catch (handlerError) {
        console.error('Error handler failed:', handlerError)
      }
    }

    // 处理重试逻辑
    if (options?.retry && appError.recoverable) {
      this.handleRetry(errorKey, options)
    }
  }

  /**
   * 处理重试
   */
  private handleRetry(errorKey: string, options: ErrorHandlerOptions): void {
    const attempts = this.retryAttempts.get(errorKey) || 0
    
    if (attempts < this.maxRetries) {
      this.retryAttempts.set(errorKey, attempts + 1)
      options.onRetry?.()
      
      // 执行重试
      const retryPromise = options.retry!()
      if (retryPromise instanceof Promise) {
        retryPromise
          .then(() => {
            // 重试成功，清除记录
            this.retryAttempts.delete(errorKey)
            this.errorCount.delete(errorKey)
          })
          .catch((error) => {
            // 重试失败，继续处理
            this.handle(error, { ...options, retry: undefined })
          })
      }
    } else {
      // 达到最大重试次数
      message.error(`操作失败，已重试 ${this.maxRetries} 次`)
      this.retryAttempts.delete(errorKey)
      options.onCancel?.()
    }
  }

  /**
   * 标准化错误对象
   */
  private normalizeError(error: Error | AppError): AppError {
    if (error instanceof AppError) {
      return error
    }
    
    // 尝试从错误消息推断错误类型
    if (error.message.includes('网络') || error.message.includes('Network')) {
      return new NetworkError(error.message, error)
    }
    
    if (error.message.includes('权限') || error.message.includes('permission')) {
      return new PermissionError(error.message)
    }
    
    return new AppError(error.message, {
      originalError: error,
      code: 'UNKNOWN_ERROR',
      category: ErrorCategory.UNKNOWN,
    })
  }

  /**
   * 包装异步函数，自动处理错误
   */
  wrap<T extends (...args: any[]) => Promise<any>>(fn: T, options?: ErrorHandlerOptions): T {
    return ((...args: any[]) => {
      return fn(...args).catch((error: Error) => {
        this.handle(error, options)
        throw error
      })
    }) as T
  }

  /**
   * 获取错误统计
   */
  getErrorStats(): { errorKey: string; count: number }[] {
    return Array.from(this.errorCount.entries()).map(([errorKey, count]) => ({
      errorKey,
      count,
    }))
  }

  /**
   * 清除错误统计
   */
  clearStats(): void {
    this.errorCount.clear()
    this.retryAttempts.clear()
  }

  /**
   * 设置最大重试次数
   */
  setMaxRetries(maxRetries: number): void {
    this.maxRetries = maxRetries
  }
}

// ========================================
// 导出单例
// ========================================

export const errorService = new ErrorService()

/**
 * 便捷方法：处理错误
 */
export function handleError(error: Error | AppError): void {
  errorService.handle(error)
}

/**
 * 便捷方法：包装异步函数
 */
export function withErrorHandling<T extends (...args: any[]) => Promise<any>>(fn: T): T {
  return errorService.wrap(fn)
}

