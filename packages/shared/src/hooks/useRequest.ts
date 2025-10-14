/**
 * 请求Hook
 */

import { useState, useCallback, useRef, useEffect } from 'react'
import { apiClient } from '../services/api/client'

interface UseRequestOptions<T = any> {
  manual?: boolean // 手动触发
  pollingInterval?: number // 轮询间隔
  debounceWait?: number // 防抖延迟
  throttleWait?: number // 节流延迟
  cacheKey?: string // 缓存键
  cacheTime?: number // 缓存时间
  onSuccess?: (data: T) => void
  onError?: (error: Error) => void
  onFinally?: () => void
}

export function useRequest<T = any>(
  service: (...args: any[]) => Promise<T>,
  options: UseRequestOptions<T> = {}
) {
  const {
    manual = false,
    pollingInterval,
    debounceWait,
    throttleWait,
    cacheKey,
    cacheTime = 5 * 60 * 1000, // 默认5分钟
    onSuccess,
    onError,
    onFinally
  } = options
  
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  
  const requestRef = useRef<number>(0)
  const pollingTimerRef = useRef<NodeJS.Timeout>()
  const debounceTimerRef = useRef<NodeJS.Timeout>()
  const cacheRef = useRef<Map<string, { data: T; timestamp: number }>>(new Map())
  
  const runAsync = useCallback(async (...args: any[]): Promise<T> => {
    // 检查缓存
    if (cacheKey) {
      const cached = cacheRef.current.get(cacheKey)
      if (cached && Date.now() - cached.timestamp < cacheTime) {
        setData(cached.data)
        return cached.data
      }
    }
    
    const currentRequest = ++requestRef.current
    
    setLoading(true)
    setError(null)
    
    try {
      const result = await service(...args)
      
      // 检查是否是最新的请求
      if (currentRequest === requestRef.current) {
        setData(result)
        
        // 缓存结果
        if (cacheKey) {
          cacheRef.current.set(cacheKey, {
            data: result,
            timestamp: Date.now()
          })
        }
        
        onSuccess?.(result)
      }
      
      return result
    } catch (err) {
      const error = err as Error
      
      if (currentRequest === requestRef.current) {
        setError(error)
        onError?.(error)
      }
      
      throw error
    } finally {
      if (currentRequest === requestRef.current) {
        setLoading(false)
        onFinally?.()
      }
    }
  }, [service, cacheKey, cacheTime, onSuccess, onError, onFinally])
  
  const run = useCallback((...args: any[]) => {
    // 防抖处理
    if (debounceWait) {
      clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = setTimeout(() => {
        runAsync(...args)
      }, debounceWait)
      return
    }
    
    // 节流处理
    if (throttleWait) {
      const now = Date.now()
      const lastCall = requestRef.current
      
      if (now - lastCall >= throttleWait) {
        runAsync(...args)
      }
      return
    }
    
    runAsync(...args)
  }, [runAsync, debounceWait, throttleWait])
  
  const cancel = useCallback(() => {
    requestRef.current++
    setLoading(false)
    clearTimeout(pollingTimerRef.current)
    clearTimeout(debounceTimerRef.current)
  }, [])
  
  const refresh = useCallback(() => {
    run()
  }, [run])
  
  const mutate = useCallback((newData: T) => {
    setData(newData)
    
    // 更新缓存
    if (cacheKey) {
      cacheRef.current.set(cacheKey, {
        data: newData,
        timestamp: Date.now()
      })
    }
  }, [cacheKey])
  
  // 自动执行
  useEffect(() => {
    if (!manual) {
      run()
    }
    
    // 轮询
    if (pollingInterval && pollingInterval > 0) {
      pollingTimerRef.current = setInterval(() => {
        run()
      }, pollingInterval)
    }
    
    return () => {
      cancel()
    }
  }, [])
  
  return {
    data,
    loading,
    error,
    run,
    runAsync,
    cancel,
    refresh,
    mutate
  }
}
