/**
 * WebSocket Hook
 */

import { useEffect, useRef, useState } from 'react'
import { WebSocketClient } from '../services/websocket'
import type { WebSocketConfig } from '../types'

export function useWebSocket(url: string, config?: Partial<WebSocketConfig>) {
  const [isConnected, setIsConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState<any>(null)
  const wsRef = useRef<WebSocketClient | null>(null)
  
  useEffect(() => {
    // 创建WebSocket连接
    const ws = new WebSocketClient(url, {
      ...config,
      onOpen: (event) => {
        setIsConnected(true)
        config?.onOpen?.(event)
      },
      onMessage: (data) => {
        setLastMessage(data)
        config?.onMessage?.(data)
      },
      onClose: (event) => {
        setIsConnected(false)
        config?.onClose?.(event)
      },
      onError: (event) => {
        setIsConnected(false)
        config?.onError?.(event)
      }
    })
    
    wsRef.current = ws
    ws.connect()
    
    // 清理函数
    return () => {
      ws.disconnect()
    }
  }, [url])
  
  const sendMessage = (data: any) => {
    wsRef.current?.send(data)
  }
  
  const send = (type: string, data: any) => {
    wsRef.current?.sendMessage(type, data)
  }
  
  return {
    isConnected,
    lastMessage,
    sendMessage,
    send
  }
}
