import { useState, useCallback, useRef, useEffect } from 'react'
import { DeviceAttr } from '../services'
import { getWebSocketUrl } from '../utils/config'
import { processWebSocketRealtimeData } from '../charts/utils/iotDataFormatter'

export interface UseIotRealtimeOptions {
  onStatusChange?: (status: 'online' | 'offline') => void
  onRealtimeData?: (data: Record<string, DeviceAttr>) => void
  autoReconnect?: boolean
  maxReconnectAttempts?: number
}

export interface UseIotRealtimeReturn {
  isConnected: boolean
  realtimeMap: Record<string, DeviceAttr>
  connect: (uid: string, panelData?: Record<string, DeviceAttr>) => void
  disconnect: () => void
  reconnectCount: number
}

export function useIotRealtime(options: UseIotRealtimeOptions = {}): UseIotRealtimeReturn {
  const { 
    onStatusChange, 
    onRealtimeData, 
    autoReconnect = true, 
    maxReconnectAttempts = 5 
  } = options

  // 状态管理
  const [isConnected, setIsConnected] = useState(false)
  const [realtimeMap, setRealtimeMap] = useState<Record<string, DeviceAttr>>({})
  const [reconnectCount, setReconnectCount] = useState(0)

  // WebSocket 连接引用
  const statusWsRef = useRef<WebSocket | null>(null)
  const realtimeWsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const currentUidRef = useRef<string>('')
  const panelDataRef = useRef<Record<string, DeviceAttr>>({})
  const onRealtimeDataRef = useRef(onRealtimeData)

  // WebSocket 事件处理
  const handleStatusOpen = useCallback(() => {
    setIsConnected(true)
    setReconnectCount(0)
    onStatusChange?.('online')
  }, [onStatusChange])

  const handleStatusClose = useCallback((event: CloseEvent) => {
    setIsConnected(false)
    onStatusChange?.('offline')
    
    // 自动重连逻辑
    if (autoReconnect && reconnectCount < maxReconnectAttempts && event.code !== 1000) {
      const delay = Math.min(1000 * Math.pow(2, reconnectCount), 30000)
      reconnectTimeoutRef.current = setTimeout(() => {
        if (currentUidRef.current) {
          setReconnectCount(prev => prev + 1)
          connect(currentUidRef.current, panelDataRef.current)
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
      if (typeof response === 'object' && response !== null) {
        let data: Record<string, any> | undefined

        const typed = response as { type?: string; value?: Record<string, any> }

        if (typeof typed.type === 'string') {
          const { type, value } = typed
          if (type === 'model' && value) {
            data = value
          } else {
            return
          }
        } else {
          data = response as Record<string, any>
        }

        if (data) {
          const processedData = processWebSocketRealtimeData(
            data,
            panelDataRef.current
          )

          setRealtimeMap(processedData)
          onRealtimeDataRef.current?.(processedData)
        }
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error)
    }
  }, [])

  const handleRealtimeError = useCallback((event: Event) => {
    console.warn('WebSocket realtime connection error:', event)
  }, [])

  // 同步 onRealtimeData ref
  useEffect(() => {
    onRealtimeDataRef.current = onRealtimeData
  }, [onRealtimeData])

  // 连接方法
  const connect = useCallback((deviceUid: string, panelData?: Record<string, DeviceAttr>) => {
    disconnect()
    
    currentUidRef.current = deviceUid
    panelDataRef.current = panelData || {}
    
    if (panelData) {
      setRealtimeMap(panelData)
    }

    const baseUrl = getWebSocketUrl()
    const statusUrl = `${baseUrl}?uid=${deviceUid}&type=2`
    const realtimeUrl = `${baseUrl}?uid=${deviceUid}&type=3`
    
    try {
      // 状态连接 (type=2)
      const statusWs = new WebSocket(statusUrl)
      
      statusWs.addEventListener('open', handleStatusOpen)
      statusWs.addEventListener('close', handleStatusClose)
      statusWs.addEventListener('error', handleStatusError)
      statusWs.addEventListener('message', handleRealtimeMessage)
      
      statusWsRef.current = statusWs

      // 实时数据连接 (type=3)
      const realtimeWs = new WebSocket(realtimeUrl)
      
      realtimeWs.addEventListener('message', handleRealtimeMessage)
      realtimeWs.addEventListener('error', handleRealtimeError)
      
      realtimeWsRef.current = realtimeWs
    } catch (error) {
      console.error('Failed to create WebSocket connections:', error)
      onStatusChange?.('offline')
    }
  }, [handleStatusOpen, handleStatusClose, handleStatusError, handleRealtimeMessage, handleRealtimeError, onStatusChange])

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
    panelDataRef.current = {}
  }, [])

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
