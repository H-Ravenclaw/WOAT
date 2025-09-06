import { useEffect, useRef, useState, useCallback } from 'react'
import type { DeviceAttr } from '../services/iot'

interface UseIotRealtimeOptions {
  uid?: string
  onStatusChange?: (status: 'online' | 'offline') => void
  onRealtimeData?: (data: Record<string, DeviceAttr>) => void
}

interface UseIotRealtimeReturn {
  isConnected: boolean
  realtimeMap: Record<string, DeviceAttr>
  connect: (uid: string, initialData?: Record<string, DeviceAttr>) => void
  disconnect: () => void
}

export function useIotRealtime(options: UseIotRealtimeOptions = {}): UseIotRealtimeReturn {
  const { uid, onStatusChange, onRealtimeData } = options
  
  const [isConnected, setIsConnected] = useState(false)
  const [realtimeMap, setRealtimeMap] = useState<Record<string, DeviceAttr>>({})
  
  const statusWsRef = useRef<WebSocket | null>(null)
  const realtimeWsRef = useRef<WebSocket | null>(null)

  // WebSocket 事件处理
  const handleStatusOpen = useCallback(() => {
    setIsConnected(true)
    onStatusChange?.('online')
  }, [onStatusChange])

  const handleStatusClose = useCallback(() => {
    setIsConnected(false)
    onStatusChange?.('offline')
  }, [onStatusChange])

  const handleStatusError = useCallback(() => {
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
      // eslint-disable-next-line no-console
      console.error('Failed to parse WebSocket message:', error)
    }
  }, [onRealtimeData])

  const handleRealtimeError = useCallback((event: Event) => {
    // eslint-disable-next-line no-console
    console.log('Realtime socket error:', event)
  }, [])

  // 连接 WebSocket
  const connect = useCallback((deviceUid: string, initialData?: Record<string, DeviceAttr>) => {
    if (initialData) {
      setRealtimeMap(initialData)
    }

    // 状态连接 (type=2)
    const statusBase = (import.meta as any).env?.VITE_IOT_WS_STATUS_URL || 
                      (import.meta as any).env?.VITE_IOT_WS_URL || 
                      'ws://192.168.0.88/ws/iot/realtime'
    const statusWs = new WebSocket(`${statusBase}?uid=${deviceUid}&type=2`)
    
    statusWs.addEventListener('open', handleStatusOpen)
    statusWs.addEventListener('close', handleStatusClose)
    statusWs.addEventListener('error', handleStatusError)
    statusWs.addEventListener('message', handleRealtimeMessage)
    
    statusWsRef.current = statusWs

    // 实时数据连接 (type=3)
    const realtimeBase = (import.meta as any).env?.VITE_IOT_WS_REALTIME_URL || 
                         (import.meta as any).env?.VITE_IOT_WS_URL || 
                         'ws://192.168.0.88/ws/iot/realtime'
    const realtimeWs = new WebSocket(`${realtimeBase}?uid=${deviceUid}&type=3`)
    
    realtimeWs.addEventListener('message', handleRealtimeMessage)
    realtimeWs.addEventListener('error', handleRealtimeError)
    
    realtimeWsRef.current = realtimeWs
  }, [handleStatusOpen, handleStatusClose, handleStatusError, handleRealtimeMessage, handleRealtimeError])

  // 断开连接
  const disconnect = useCallback(() => {
    try {
      statusWsRef.current?.close()
    } catch {
      // ignore
    }
    statusWsRef.current = null

    try {
      realtimeWsRef.current?.close()
    } catch {
      // ignore
    }
    realtimeWsRef.current = null

    setIsConnected(false)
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
  }
}
