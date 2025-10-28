/**
 * 地图选择器 Hook
 * 为网关页面提供统一的地图选择功能
 */

import { useState } from 'react'

export interface UseMapSelectorReturn {
  // 地图选择器状态
  mapVisible: boolean
  setMapVisible: React.Dispatch<React.SetStateAction<boolean>>
  mapCenter: [number, number] | undefined
  
  // 处理函数
  handleOpenMap: (form: any) => void
  handleMapSelect: (position: [number, number], address: string) => void
  handleCloseMap: () => void
}

export function useMapSelector(): UseMapSelectorReturn {
  const [mapVisible, setMapVisible] = useState(false)
  const [mapCenter, setMapCenter] = useState<[number, number] | undefined>()
  const [editingForm, setEditingForm] = useState<any>(null)

  // 打开地图选择器
  const handleOpenMap = (form: any) => {
    setEditingForm(form)
    const lon = form.getFieldValue('lon')
    const lat = form.getFieldValue('lat')
    if (lon && lat) {
      setMapCenter([lon, lat])
    } else {
      setMapCenter(undefined)
    }
    setMapVisible(true)
  }
  
  // 地图选择回调
  const handleMapSelect = (position: [number, number], address: string) => {
    if (editingForm) {
      editingForm.setFieldsValue({
        address,
        lon: position[0],
        lat: position[1]
      })
    }
  }
  
  // 关闭地图
  const handleCloseMap = () => {
    setMapVisible(false)
    setMapCenter(undefined)
  }

  return {
    mapVisible,
    setMapVisible,
    mapCenter,
    handleOpenMap,
    handleMapSelect,
    handleCloseMap
  }
}

