/**
 * 设备选项 Hook
 * 用于获取设备列表并转换为选项格式
 */

import { useState, useEffect, useCallback } from 'react'
import { deviceApi } from '@shared/services/api/modules/iot'

interface UseDeviceOptionsOptions {
  deviceType?: 'Gateway' | 'Child' | string
  autoLoad?: boolean
}

interface DeviceOption {
  label: string
  value: string | number
}

export const useDeviceOptions = (options?: UseDeviceOptionsOptions) => {
  const { deviceType, autoLoad = true } = options || {}
  
  const [deviceOptions, setDeviceOptions] = useState<DeviceOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const loadDevices = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const res = await deviceApi.list({ size: 9999, current: 1 })
      const rawList = Array.isArray(res.data) 
        ? res.data 
        : (res.data as any)?.records || []
      
      // 过滤设备类型
      let filteredDevices = rawList
      if (deviceType) {
        filteredDevices = rawList.filter((d: any) => d.deviceType === deviceType)
      }
      
      // 转换为选项格式
      const options = filteredDevices.map((d: any) => ({
        label: d.name,
        value: d.name, // 使用name作为value，因为demo项目中设备名称是字符串
      }))
      
      setDeviceOptions(options)
    } catch (err) {
      console.error('加载设备列表失败:', err)
      setError(err as Error)
    } finally {
      setLoading(false)
    }
  }, [deviceType])

  useEffect(() => {
    if (autoLoad) {
      loadDevices()
    }
  }, [autoLoad, loadDevices])

  return {
    deviceOptions,
    loading,
    error,
    reload: loadDevices,
  }
}


