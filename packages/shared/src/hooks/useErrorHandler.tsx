/**
 * useErrorHandler Hook
 * 提供统一的错误处理接口
 */

import { useCallback, useRef } from 'react'
import { errorService, ErrorHandlerOptions, AppError } from '../services/error'
import { message, Modal } from 'antd'

export interface UseErrorHandlerOptions extends ErrorHandlerOptions {
  /**
   * 是否显示确认对话框
   */
  showConfirm?: boolean
  
  /**
   * 确认对话框标题
   */
  confirmTitle?: string
  
  /**
   * 确认对话框内容
   */
  confirmContent?: string
}

export interface UseErrorHandlerReturn {
  /**
   * 处理错误
   */
  handleError: (error: Error | AppError, customOptions?: UseErrorHandlerOptions) => void
  
  /**
   * 包装异步函数
   */
  wrapAsync: <T extends (...args: any[]) => Promise<any>>(
    fn: T,
    customOptions?: UseErrorHandlerOptions
  ) => T
  
  /**
   * 安全执行异步函数
   */
  safeExecute: <T = any>(
    fn: () => Promise<T>,
    customOptions?: UseErrorHandlerOptions
  ) => Promise<T | null>
  
  /**
   * 显示错误确认对话框
   */
  showErrorConfirm: (
    error: Error | AppError,
    options?: {
      onOk?: () => void
      onCancel?: () => void
    }
  ) => void
}

/**
 * 错误处理 Hook
 */
export function useErrorHandler(defaultOptions?: UseErrorHandlerOptions): UseErrorHandlerReturn {
  const optionsRef = useRef(defaultOptions)
  optionsRef.current = defaultOptions

  /**
   * 处理错误
   */
  const handleError = useCallback((error: Error | AppError, customOptions?: UseErrorHandlerOptions) => {
    const mergedOptions = { ...optionsRef.current, ...customOptions }
    
    // 如果需要显示确认对话框
    if (mergedOptions.showConfirm) {
      showErrorConfirm(error, {
        onOk: mergedOptions.onRetry,
        onCancel: mergedOptions.onCancel,
      })
      return
    }
    
    // 使用错误服务处理
    errorService.handle(error, mergedOptions)
  }, [])

  /**
   * 包装异步函数
   */
  const wrapAsync = useCallback(
    <T extends (...args: any[]) => Promise<any> = any>(
      fn: T,
      customOptions?: UseErrorHandlerOptions
    ): T => {
      return ((...args: any[]) => {
        return fn(...args).catch((error: Error) => {
          handleError(error, customOptions)
          throw error
        })
      }) as T
    },
    [handleError]
  )

  /**
   * 安全执行异步函数（捕获错误但不抛出）
   */
  const safeExecute = useCallback(
    async <T = any,>(
      fn: () => Promise<T>,
      customOptions?: UseErrorHandlerOptions
    ): Promise<T | null> => {
      try {
        return await fn()
      } catch (error) {
        handleError(error as Error, customOptions)
        return null
      }
    },
    [handleError]
  )

  /**
   * 显示错误确认对话框
   */
  const showErrorConfirm = useCallback(
    (
      error: Error | AppError,
      options?: {
        onOk?: () => void
        onCancel?: () => void
      }
    ) => {
      const appError = error instanceof AppError ? error : new AppError(error.message)
      
      Modal.confirm({
        title: '操作失败',
        content: (
          <div>
            <p>{appError.message}</p>
            {appError.recoverable && <p>是否重试？</p>}
          </div>
        ),
        okText: appError.recoverable ? '重试' : '确定',
        cancelText: '取消',
        onOk: () => {
          options?.onOk?.()
        },
        onCancel: () => {
          options?.onCancel?.()
        },
      })
    },
    []
  )

  return {
    handleError,
    wrapAsync,
    safeExecute,
    showErrorConfirm,
  }
}

/**
 * 使用简化版错误处理
 */
export function useSimpleErrorHandler() {
  return useCallback((error: Error | AppError, customMessage?: string) => {
    const errorMessage = customMessage || (error instanceof AppError ? error.message : error.message)
    message.error(errorMessage)
    console.error('Error:', error)
  }, [])
}

