/**
 * WebSocket服务 - 实时通信管理
 */

import { WebSocketEvents } from '../../constants'
import type { WebSocketConfig, WebSocketMessage } from '../../types'

// ========================================
// WebSocket客户端类
// ========================================

export class WebSocketClient {
  private ws: WebSocket | null = null
  private url: string
  private config: WebSocketConfig
  private reconnectTimer: NodeJS.Timeout | null = null
  private heartbeatTimer: NodeJS.Timeout | null = null
  private reconnectAttempts: number = 0
  private messageHandlers: Map<string, Set<(data: any) => void>> = new Map()
  private isManualClose: boolean = false
  
  constructor(url: string, config?: Partial<WebSocketConfig>) {
    this.url = url
    this.config = {
      url,
      reconnect: true,
      reconnectInterval: 5000,
      reconnectAttempts: 10,
      heartbeatInterval: 30000,
      ...config
    }
  }
  
  /**
   * 连接WebSocket
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.isManualClose = false
        
        // 创建WebSocket连接
        this.ws = new WebSocket(this.url, this.config.protocols)
        
        // 连接成功
        this.ws.onopen = (event) => {
          console.log('[WebSocket] 连接成功:', this.url)
          this.reconnectAttempts = 0
          this.startHeartbeat()
          
          if (this.config.onOpen) {
            this.config.onOpen(event)
          }
          
          this.emit(WebSocketEvents.CONNECT, event)
          resolve()
        }
        
        // 接收消息
        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            
            // 处理心跳响应
            if (data.type === WebSocketEvents.HEARTBEAT) {
              this.resetHeartbeat()
              return
            }
            
            // 处理业务消息
            if (this.config.onMessage) {
              this.config.onMessage(data)
            }
            
            this.emit(data.type || WebSocketEvents.MESSAGE, data.data || data)
          } catch (error) {
            console.error('[WebSocket] 消息解析失败:', error)
          }
        }
        
        // 连接错误
        this.ws.onerror = (event) => {
          console.error('[WebSocket] 连接错误:', event)
          
          if (this.config.onError) {
            this.config.onError(event)
          }
          
          this.emit(WebSocketEvents.ERROR, event)
          reject(new Error('WebSocket连接失败'))
        }
        
        // 连接关闭
        this.ws.onclose = (event) => {
          console.log('[WebSocket] 连接关闭:', event.code, event.reason)
          
          this.stopHeartbeat()
          
          if (this.config.onClose) {
            this.config.onClose(event)
          }
          
          this.emit(WebSocketEvents.DISCONNECT, event)
          
          // 自动重连
          if (this.config.reconnect && !this.isManualClose) {
            this.reconnect()
          }
        }
      } catch (error) {
        reject(error)
      }
    })
  }
  
  /**
   * 断开连接
   */
  disconnect(): void {
    this.isManualClose = true
    this.stopHeartbeat()
    this.stopReconnect()
    
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }
  
  /**
   * 发送消息
   */
  send(data: any): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('[WebSocket] 连接未就绪，无法发送消息')
      return
    }
    
    const message = typeof data === 'string' ? data : JSON.stringify(data)
    this.ws.send(message)
  }
  
  /**
   * 发送类型化消息
   */
  sendMessage<T = any>(type: string, data: T): void {
    this.send({
      type,
      data,
      timestamp: Date.now()
    } as WebSocketMessage<T>)
  }
  
  /**
   * 订阅消息
   */
  on(type: string, handler: (data: any) => void): void {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, new Set())
    }
    
    this.messageHandlers.get(type)!.add(handler)
  }
  
  /**
   * 取消订阅
   */
  off(type: string, handler?: (data: any) => void): void {
    if (!this.messageHandlers.has(type)) {
      return
    }
    
    if (handler) {
      this.messageHandlers.get(type)!.delete(handler)
    } else {
      this.messageHandlers.delete(type)
    }
  }
  
  /**
   * 触发事件
   */
  private emit(type: string, data: any): void {
    const handlers = this.messageHandlers.get(type)
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error(`[WebSocket] 事件处理器错误 (${type}):`, error)
        }
      })
    }
  }
  
  /**
   * 重连
   */
  private reconnect(): void {
    if (this.reconnectAttempts >= this.config.reconnectAttempts!) {
      console.error('[WebSocket] 重连次数超限，放弃重连')
      return
    }
    
    this.reconnectAttempts++
    console.log(`[WebSocket] 尝试重连 (${this.reconnectAttempts}/${this.config.reconnectAttempts})`)
    
    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(error => {
        console.error('[WebSocket] 重连失败:', error)
      })
    }, this.config.reconnectInterval)
    
    this.emit(WebSocketEvents.RECONNECT, this.reconnectAttempts)
  }
  
  /**
   * 停止重连
   */
  private stopReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }
  
  /**
   * 开始心跳
   */
  private startHeartbeat(): void {
    this.stopHeartbeat()
    
    this.heartbeatTimer = setInterval(() => {
      this.sendMessage(WebSocketEvents.HEARTBEAT, { timestamp: Date.now() })
    }, this.config.heartbeatInterval)
  }
  
  /**
   * 重置心跳
   */
  private resetHeartbeat(): void {
    this.startHeartbeat()
  }
  
  /**
   * 停止心跳
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }
  
  /**
   * 获取连接状态
   */
  getState(): number {
    return this.ws?.readyState ?? WebSocket.CLOSED
  }
  
  /**
   * 是否已连接
   */
  isConnected(): boolean {
    return this.getState() === WebSocket.OPEN
  }
}

// ========================================
// WebSocket管理器
// ========================================

class WebSocketManager {
  private clients: Map<string, WebSocketClient> = new Map()
  
  /**
   * 创建WebSocket客户端
   */
  create(key: string, url: string, config?: Partial<WebSocketConfig>): WebSocketClient {
    // 如果已存在，先关闭
    if (this.clients.has(key)) {
      this.close(key)
    }
    
    const client = new WebSocketClient(url, config)
    this.clients.set(key, client)
    
    return client
  }
  
  /**
   * 获取WebSocket客户端
   */
  get(key: string): WebSocketClient | undefined {
    return this.clients.get(key)
  }
  
  /**
   * 关闭WebSocket客户端
   */
  close(key: string): void {
    const client = this.clients.get(key)
    if (client) {
      client.disconnect()
      this.clients.delete(key)
    }
  }
  
  /**
   * 关闭所有WebSocket客户端
   */
  closeAll(): void {
    this.clients.forEach(client => {
      client.disconnect()
    })
    this.clients.clear()
  }
}

// ========================================
// 导出
// ========================================

export const wsManager = new WebSocketManager()

export default wsManager
