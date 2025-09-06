import { useEffect, useRef, useState, useCallback } from 'react'
import type { DeviceAttr } from '../services/iot'

interface UseIotRealtimeOptions {
  uid?: string
  onStatusChange?: (status: 'online' | 'offline') => void
  onRealtimeData?: (data: Record<string, DeviceAttr>) => void
  autoReconnect?: boolean
  maxReconnectAttempts?: number
}

interface UseIotRealtimeReturn {
  isConnected: boolean
  realtimeMap: Record<string, DeviceAttr>
  connect: (uid: string, initialData?: Record<string, DeviceAttr>) => void
  disconnect: () => void
  reconnectCount: number
}

export function useIotRealtime(options: UseIotRealtimeOptions = {}): UseIotRealtimeReturn {
  const { 
    uid, 
    onStatusChange, 
    onRealtimeData, 
    autoReconnect = true,
    maxReconnectAttempts = 3 
  } = options
  
  const [isConnected, setIsConnected] = useState(false)
  const [realtimeMap, setRealtimeMap] = useState<Record<string, DeviceAttr>>({})
  const [reconnectCount, setReconnectCount] = useState(0)
  
  const statusWsRef = useRef<WebSocket | null>(null)
  const realtimeWsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const currentUidRef = useRef<string>('')

  // 获取 WebSocket 基础 URL
  const getWebSocketUrl = useCallback(() => {
    const wsUrl = (import.meta as any).env?.VITE_IOT_WS_URL
    if (wsUrl) return wsUrl
    
    // 从 API 代理目标推断 WebSocket URL
    const apiTarget = (import.meta as any).env?.VITE_API_PROXY_TARGET
    if (apiTarget) {
      return apiTarget.replace(/^https?:/, 'ws:').replace('/api', '/ws/iot/realtime')
    }
    
    // 如果没有配置环境变量，抛出错误而不是使用硬编码回退
    throw new Error('WebSocket URL not configured. Please set VITE_IOT_WS_URL or VITE_API_PROXY_TARGET environment variable.')
  }, [])

  // WebSocket 事件处理
  const handleStatusOpen = useCallback(() => {
    setIsConnected(true)
    setReconnectCount(0)
    onStatusChange?.('online')
  }, [onStatusChange])

  const handleStatusClose = useCallback((event: CloseEvent) => {
    setIsConnected(false)
    onStatusChange?.('offline')
    
    // 如果不是正常关闭且启用自动重连
    if (event.code !== 1000 && autoReconnect && reconnectCount < maxReconnectAttempts) {
      const delay = Math.min(1000 * Math.pow(2, reconnectCount), 10000) // 指数退避，最大10秒
      reconnectTimeoutRef.current = setTimeout(() => {
        if (currentUidRef.current) {
          setReconnectCount(prev => prev + 1)
          connect(currentUidRef.current)
        }
      }, delay)
    }
  }, [onStatusChange, autoReconnect, reconnectCount, maxReconnectAttempts])

  const handleStatusError = useCallback((event: Event) => {
    console.warn('WebSocket status connection error:', event)
    setIsConnected(false)
    onStatusChange?.('offline')
  }, [onStatusChange])

  const handleRealtimeMessage = useCallback((event: MessageEvent) => {
    try {
      const response = JSON.parse(event.data)
      if (typeof response === 'object') {
        const { type, value: data } = response as {
          type?: string
          value?: Record<string, any>
        }
        
        if (type === 'model' && data) {
          setRealtimeMap((prev) => {
            const next: Record<string, DeviceAttr> = { ...prev }
            for (const key in data) {
              const prevItem = next[key] || ({} as DeviceAttr)
              next[key] = { ...prevItem, ...data[key] } as DeviceAttr
            }
            onRealtimeData?.(next)
            return next
          })
        }
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error)
    }
  }, [onRealtimeData])

  const handleRealtimeError = useCallback((event: Event) => {
    console.warn('WebSocket realtime connection error:', event)
  }, [])

  // 连接 WebSocket
  const connect = useCallback((deviceUid: string, initialData?: Record<string, DeviceAttr>) => {
    // 清理之前的连接
    disconnect()
    
    currentUidRef.current = deviceUid
    
    if (initialData) {
      setRealtimeMap(initialData)
    }

    const baseUrl = getWebSocketUrl()
    
    try {
      // 状态连接 (type=2)
      const statusWs = new WebSocket(`${baseUrl}?uid=${deviceUid}&type=2`)
      
      statusWs.addEventListener('open', handleStatusOpen)
      statusWs.addEventListener('close', handleStatusClose)
      statusWs.addEventListener('error', handleStatusError)
      statusWs.addEventListener('message', handleRealtimeMessage)
      
      statusWsRef.current = statusWs

      // 实时数据连接 (type=3)
      const realtimeWs = new WebSocket(`${baseUrl}?uid=${deviceUid}&type=3`)
      
      realtimeWs.addEventListener('message', handleRealtimeMessage)
      realtimeWs.addEventListener('error', handleRealtimeError)
      
      realtimeWsRef.current = realtimeWs
    } catch (error) {
      console.error('Failed to create WebSocket connections:', error)
      setIsConnected(false)
      onStatusChange?.('offline')
    }
  }, [getWebSocketUrl, handleStatusOpen, handleStatusClose, handleStatusError, handleRealtimeMessage, handleRealtimeError, onStatusChange])

  // 断开连接
  const disconnect = useCallback(() => {
    // 清理重连定时器
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }
    
    // 关闭 WebSocket 连接
    if (statusWsRef.current?.readyState === WebSocket.OPEN) {
      statusWsRef.current.close(1000, 'Manual disconnect')
    }
    statusWsRef.current = null

    if (realtimeWsRef.current?.readyState === WebSocket.OPEN) {
      realtimeWsRef.current.close(1000, 'Manual disconnect')
    }
    realtimeWsRef.current = null

    setIsConnected(false)
    setReconnectCount(0)
    currentUidRef.current = ''
  }, [])

  // 自动连接
  useEffect(() => {
    if (uid) {
      connect(uid)
    }
    
    return () => {
      disconnect()
    }
  }, [uid, connect, disconnect])

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  return {
    isConnected,
    realtimeMap,
    connect,
    disconnect,
    reconnectCount,
  }
}
