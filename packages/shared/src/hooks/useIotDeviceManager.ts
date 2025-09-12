import { useEffect, useState, useCallback, useRef } from 'react'
import { iotService, DeviceData, DeviceAttr } from '../services/iot'
import { useIotRealtime } from './useIotRealtime'
import { formatIotRealtimeMap } from '../charts/utils/iotDataFormatter'

interface UseIotDeviceManagerOptions {
  autoConnect?: boolean
  onStatusChange?: (status: 'online' | 'offline') => void
  onRealtimeData?: (data: Record<string, DeviceAttr>) => void
  onError?: (error: Error) => void
}

interface UseIotDeviceManagerReturn {
  // 设备基础信息
  deviceData: DeviceData | null
  keyPoint: string
  loading: boolean
  error: Error | null
  
  // 实时数据
  isConnected: boolean
  realtimeMap: Record<string, DeviceAttr>
  
  // 操作方法
  initializeDevice: () => Promise<void>
  connectRealtime: () => void
  disconnectRealtime: () => void
  refresh: () => Promise<void>
}

export function useIotDeviceManager(
  options: UseIotDeviceManagerOptions = {}
): UseIotDeviceManagerReturn {
  const { autoConnect = true, onStatusChange, onRealtimeData, onError } = options
  
  // 状态管理
  const [deviceData, setDeviceData] = useState<DeviceData | null>(null)
  const [keyPoint, setKeyPoint] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [panelData, setPanelData] = useState<Record<string, DeviceAttr>>({})

  // WebSocket 实时数据管理
  const { isConnected, realtimeMap: rawRealtimeMap, connect, disconnect } = useIotRealtime({
    onStatusChange: (status) => {
      // 更新设备状态
      setDeviceData(prev => prev ? { ...prev, status } : prev)
      onStatusChange?.(status)
    },
    onRealtimeData: (rawData) => {
      // 在这里统一格式化整合后的数据
      const formattedData = formatIotRealtimeMap(rawData)
      onRealtimeData?.(formattedData)
    },
  })

  // 格式化后的实时数据
  const realtimeMap = formatIotRealtimeMap(rawRealtimeMap)

  // 初始化设备数据
  const initializeDevice = useCallback(async (): Promise<void> => {
    try {
      setLoading(true)
      setError(null)
      
      // 1. 获取设备信息
      const device = await iotService.getDeviceInfo()
      
      // 2. 获取面板详情
      const panelDetail = await iotService.getPanelDetail(device.id)
      setPanelData(panelDetail)

      // 3. 合并设备信息和面板详情，确保 attrs 包含在 deviceData 中
      // panelDetail 是 Record<string, DeviceAttr>，需要转换为数组
      const attrsArray = Object.values(panelDetail)
      setDeviceData({
        ...device, 
        attrs: attrsArray, // 转换为数组格式
        status: isConnected ? 'online' : 'offline' 
      })

      // 4. 获取关键点
      const keyPointData = await iotService.getModelKeyPoint(device.uid)
      setKeyPoint(keyPointData)
      
      // 5. 自动连接 WebSocket（如果启用）
      if (autoConnect && device.uid) {
        connect(device.uid, panelDetail)
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to initialize device')
      setError(error)
      onError?.(error)
      
      // 不重新抛出错误，让组件继续渲染错误状态
      console.error('Device initialization failed:', error)
    } finally {
      setLoading(false)
    }
  }, [autoConnect, isConnected, connect, onError])

  // 手动连接实时数据
  const connectRealtime = useCallback(() => {
    if (deviceData?.uid) {
      connect(deviceData.uid, panelData)
    }
  }, [deviceData?.uid, panelData, connect])

  // 断开实时数据
  const disconnectRealtime = useCallback(() => {
    disconnect()
  }, [disconnect])

  // 刷新数据
  const refresh = useCallback(async () => {
    await initializeDevice()
  }, [initializeDevice])

  const initializedRef = useRef(false)

  // 自动初始化
  useEffect(() => {
    if (autoConnect && !initializedRef.current) {
      initializeDevice()
      initializedRef.current = true
    }
  }, [autoConnect]) 

  return {
    // 设备基础信息
    deviceData,
    keyPoint,
    loading,
    error,
    
    // 实时数据
    isConnected,
    realtimeMap,
    
    // 操作方法
    initializeDevice,
    connectRealtime,
    disconnectRealtime,
    refresh,
  }
}
