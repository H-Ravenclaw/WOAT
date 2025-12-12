import { useEffect, useState, useCallback, useRef } from 'react'
import { iotService, DeviceData, DeviceAttr } from '../services'
import { useIotRealtime } from './useIotRealtime'
import { formatIotRealtimeMap, IotDataFormatConfig } from '../charts/utils/iotDataFormatter'

interface UseIotDeviceManagerOptions {
  autoConnect?: boolean
  onStatusChange?: (status: 'online' | 'offline') => void
  onRealtimeData?: (data: Record<string, DeviceAttr>) => void
  onError?: (error: Error) => void
  onPermissionDenied?: (error: Error) => void
  formatConfig?: IotDataFormatConfig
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
  
  // 权限状态
  hasPermission: boolean
  permissionError: Error | null
  
  // 操作方法
  initializeDevice: () => Promise<void>
  connectRealtime: () => void
  disconnectRealtime: () => void
  refresh: () => Promise<void>
}

export function useIotDeviceManager(
  options: UseIotDeviceManagerOptions = {}
): UseIotDeviceManagerReturn {
  const { autoConnect = true, onStatusChange, onRealtimeData, onError, onPermissionDenied, formatConfig } = options
  
  // 状态管理
  const [deviceData, setDeviceData] = useState<DeviceData | null>(null)
  const [keyPoint, setKeyPoint] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [panelData, setPanelData] = useState<Record<string, DeviceAttr>>({})
  const [hasPermission, setHasPermission] = useState(true)
  const [permissionError, setPermissionError] = useState<Error | null>(null)

  // WebSocket 实时数据管理
  // 使用 useCallback 确保回调函数的引用稳定
  const handleRealtimeDataUpdate = useCallback((rawData: Record<string, DeviceAttr>) => {
    const formattedData = formatIotRealtimeMap(rawData, formatConfig)
    onRealtimeData?.(formattedData)
  }, [onRealtimeData, formatConfig])

  const { isConnected, realtimeMap: rawRealtimeMap, connect, disconnect } = useIotRealtime({
    onStatusChange: (status) => {
      // 不要覆盖设备状态，只通知外部
      console.log('WebSocket 状态变化:', status, '但不覆盖设备状态')
      onStatusChange?.(status)
    },
    onRealtimeData: handleRealtimeDataUpdate,
  })

  // 格式化后的实时数据
  const realtimeMap = formatIotRealtimeMap(rawRealtimeMap, formatConfig)

  // 如果没有实时数据但有面板数据，使用面板数据作为初始显示
  const effectiveRealtimeMap = Object.keys(realtimeMap).length > 0 ? realtimeMap : panelData

  // 初始化设备数据
  const initializeDevice = useCallback(async (): Promise<void> => {
    try {
      setLoading(true)
      setError(null)
      setPermissionError(null)
      setHasPermission(true)
      
      // 1. 获取设备信息（包含权限验证）
      const deviceResponse = await iotService.getDeviceInfo()
      const device = deviceResponse.data
      
      // 2. 获取面板详情 (参考demo项目实现)
      const panelDetailResponse = await iotService.getPanelDetail(device.id)
      const panelDetailData = panelDetailResponse.data
      
      // 根据demo项目的数据结构处理响应
      const attrs = panelDetailData.attrs || []
      const panelDetailMap: Record<string, DeviceAttr> = {}
      attrs.forEach((attr: DeviceAttr) => {
        panelDetailMap[attr.field] = attr
      })
      setPanelData(panelDetailMap)

      // 3. 合并设备信息和面板详情，确保 attrs 包含在 deviceData 中
      const finalDeviceData: DeviceData = {
        ...device, 
        attrs: attrs, // 直接使用从API返回的attrs数组
      }
      setDeviceData(finalDeviceData)

      // 4. 获取关键点
      const keyPointResponse = await iotService.getModelKeyPoint(device.uid)
      const keyPointData = keyPointResponse.data
      
      // 如果 API 返回空，使用 product.id 作为后备
      const finalKeyPoint = keyPointData || device.product?.id || ''
      setKeyPoint(finalKeyPoint)
      
      // 5. 自动连接 WebSocket（如果启用）
      if (autoConnect && device.uid) {
        connect(device.uid, panelDetailMap)
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to initialize device')
      
      // 判断是否为权限错误
      if (error.message.includes('没有权限查看该设备')) {
        setHasPermission(false)
        setPermissionError(error)
        onPermissionDenied?.(error)
      } else {
        setError(error)
        onError?.(error)
      }
      
      // 不重新抛出错误，让组件继续渲染错误状态
      console.error('Device initialization failed:', error)
    } finally {
      setLoading(false)
    }
  }, [autoConnect, isConnected, connect, onError, onPermissionDenied, formatConfig])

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
    realtimeMap: effectiveRealtimeMap,
    
    // 权限状态
    hasPermission,
    permissionError,
    
    // 操作方法
    initializeDevice,
    connectRealtime,
    disconnectRealtime,
    refresh,
  }
}
