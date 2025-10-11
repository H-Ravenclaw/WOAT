/**
 * IoT WebSocket服务
 * 基于Demo项目的实时数据WebSocket实现
 */

import type { RealtimeData } from '../api/iotApi'

// ===================================
// WebSocket状态类型
// ===================================

export type WebSocketStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export interface WebSocketOptions {
  url: string
  protocols?: string[]
  reconnectAttempts?: number
  reconnectInterval?: number
  heartbeatInterval?: number
}

// ===================================
// IoT WebSocket类
// ===================================

export class IotWebSocket {
  private ws: WebSocket | null = null
  private status: WebSocketStatus = 'disconnected'
  private reconnectAttempts = 0
  private maxReconnectAttempts: number
  private reconnectInterval: number
  private heartbeatInterval: number
  private heartbeatTimer: NodeJS.Timeout | null = null
  private listeners: Map<string, ((data: any) => void)[]> = new Map()

  constructor(private options: WebSocketOptions) {
    this.maxReconnectAttempts = options.reconnectAttempts || 5
    this.reconnectInterval = options.reconnectInterval || 3000
    this.heartbeatInterval = options.heartbeatInterval || 30000
  }

  // ===================================
  // 连接管理
  // ===================================

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.status = 'connecting'
        this.ws = new WebSocket(this.options.url, this.options.protocols)

        this.ws.onopen = () => {
          console.log('🔌 IoT WebSocket连接成功:', this.options.url)
          this.status = 'connected'
          this.reconnectAttempts = 0
          this.startHeartbeat()
          this.emit('connected', null)
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            console.log('📡 收到IoT数据:', data)
            this.handleMessage(data)
          } catch (error) {
            console.error('❌ WebSocket数据解析失败:', error)
          }
        }

        this.ws.onclose = () => {
          console.log('🔌 IoT WebSocket连接关闭')
          this.status = 'disconnected'
          this.stopHeartbeat()
          this.emit('disconnected', null)
          this.attemptReconnect()
        }

        this.ws.onerror = (error) => {
          console.error('❌ IoT WebSocket错误:', error)
          this.status = 'error'
          this.emit('error', error)
          reject(error)
        }
      } catch (error) {
        this.status = 'error'
        reject(error)
      }
    })
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.stopHeartbeat()
    this.status = 'disconnected'
  }

  // ===================================
  // 消息处理
  // ===================================

  private handleMessage(data: any): void {
    // 根据消息类型分发到不同的监听器
    if (data.type === 'deviceData') {
      this.emit('deviceData', data.payload)
    } else if (data.type === 'deviceStatus') {
      this.emit('deviceStatus', data.payload)
    } else if (data.type === 'alarm') {
      this.emit('alarm', data.payload)
    } else {
      this.emit('message', data)
    }
  }

  // ===================================
  // 事件监听器
  // ===================================

  on(event: string, callback: (data: any) => void): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event)!.push(callback)
  }

  off(event: string, callback?: (data: any) => void): void {
    if (!this.listeners.has(event)) return
    
    if (callback) {
      const listeners = this.listeners.get(event)!
      const index = listeners.indexOf(callback)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    } else {
      this.listeners.delete(event)
    }
  }

  private emit(event: string, data: any): void {
    const listeners = this.listeners.get(event)
    if (listeners) {
      listeners.forEach(callback => callback(data))
    }
  }

  // ===================================
  // 心跳机制
  // ===================================

  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }))
      }
    }, this.heartbeatInterval)
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  // ===================================
  // 重连机制
  // ===================================

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`🔄 尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
      
      setTimeout(() => {
        this.connect().catch(error => {
          console.error('❌ 重连失败:', error)
        })
      }, this.reconnectInterval)
    } else {
      console.error('❌ WebSocket重连次数超限')
      this.emit('reconnectFailed', null)
    }
  }

  // ===================================
  // 公共方法
  // ===================================

  getStatus(): WebSocketStatus {
    return this.status
  }

  isConnected(): boolean {
    return this.status === 'connected' && this.ws?.readyState === WebSocket.OPEN
  }

  send(data: any): void {
    if (this.isConnected()) {
      this.ws!.send(JSON.stringify(data))
    } else {
      console.warn('⚠️ WebSocket未连接，无法发送数据')
    }
  }
}

// ===================================
// Hook：useIotWebSocket
// ===================================

export function useIotWebSocket(deviceId: string) {
  const [data, setData] = useState<RealtimeData | null>(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!deviceId) return

    const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws/iot/realtime?uid=${deviceId}&type=123`
    
    const ws = new IotWebSocket({
      url: wsUrl,
      reconnectAttempts: 5,
      reconnectInterval: 3000,
      heartbeatInterval: 30000
    })

    // 监听连接状态
    ws.on('connected', () => setConnected(true))
    ws.on('disconnected', () => setConnected(false))
    ws.on('error', (err) => setError(err))

    // 监听数据更新
    ws.on('message', (realtimeData) => {
      setData(realtimeData)
    })

    // 连接WebSocket
    ws.connect().catch(err => setError(err))

    // 清理函数
    return () => {
      ws.disconnect()
    }
  }, [deviceId])

  return { data, connected, error }
}
