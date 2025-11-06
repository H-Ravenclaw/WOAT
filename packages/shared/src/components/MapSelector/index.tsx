/**
 * 地图选择组件
 * 基于高德地图实现地址选择和定位功能
 */

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { Modal, Input, Button, message, Space } from 'antd'
import { EnvironmentOutlined, AimOutlined } from '@ant-design/icons'
import AMapLoader from '@amap/amap-jsapi-loader'
import { AMAP_CONFIG } from '../../config/amap'
import './style.scss'

export interface MapSelectorProps {
  /**
   * 模态框可见性
   */
  visible: boolean
  
  /**
   * 关闭回调
   */
  onClose: () => void
  
  /**
   * 选择地址回调
   * @param position 经纬度 [lng, lat]
   * @param address 地址文本
   */
  onSelect: (position: [number, number], address: string) => void
  
  /**
   * 初始中心点
   */
  center?: [number, number]
  
  /**
   * 缩放级别
   */
  zoom?: number
  
  /**
   * 标题
   */
  title?: string
}

export const MapSelector: React.FC<MapSelectorProps> = ({
  visible,
  onClose,
  onSelect,
  center = AMAP_CONFIG.center,
  zoom = AMAP_CONFIG.zoom,
  title = '选择位置'
}) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<any>(null)
  const markerInstance = useRef<any>(null)
  const geocoderInstance = useRef<any>(null)
  
  const [currentPosition, setCurrentPosition] = useState<[number, number]>(center)
  const [currentAddress, setCurrentAddress] = useState<string>('')
  const [searchKeyword, setSearchKeyword] = useState<string>('')
  const [loading, setLoading] = useState(false)

  /**
   * 初始化地图
   */
  const initMap = useCallback(async () => {
    if (!mapRef.current) return

    try {
      // 设置安全密钥
      ;(window as any)._AMapSecurityConfig = {
        securityJsCode: AMAP_CONFIG.securityJsCode
      }

      // 加载高德地图
      const AMap = await AMapLoader.load({
        key: AMAP_CONFIG.key,
        version: AMAP_CONFIG.version,
        plugins: [...AMAP_CONFIG.plugins]
      })

      // 创建地图实例
      const map = new AMap.Map(mapRef.current, {
        center: center,
        zoom: zoom,
        resizeEnable: true
      })

      mapInstance.current = map

      // 添加工具栏和比例尺
      map.addControl(new AMap.ToolBar())
      map.addControl(new AMap.Scale())

      // 创建地理编码器
      geocoderInstance.current = new AMap.Geocoder()

      // 创建标记
      const marker = new AMap.Marker({
        position: center,
        draggable: true,
        cursor: 'move'
      })
      marker.setMap(map)
      markerInstance.current = marker

      // 标记拖拽结束事件
      marker.on('dragend', (e: any) => {
        const position = e.target.getPosition()
        const lngLat: [number, number] = [position.lng, position.lat]
        setCurrentPosition(lngLat)
        reverseGeocode(lngLat)
      })

      // 地图点击事件
      map.on('click', (e: any) => {
        const lngLat: [number, number] = [e.lnglat.lng, e.lnglat.lat]
        marker.setPosition(lngLat)
        setCurrentPosition(lngLat)
        reverseGeocode(lngLat)
      })

      // 逆地理编码（获取当前位置地址）
      reverseGeocode(center)
    } catch (error) {
      console.error('地图加载失败:', error)
      message.error('地图加载失败，请检查网络连接')
    }
  }, [center, zoom])

  /**
   * 逆地理编码 - 根据坐标获取地址
   */
  const reverseGeocode = useCallback((position: [number, number]) => {
    if (!geocoderInstance.current) return

    geocoderInstance.current.getAddress(position, (status: string, result: any) => {
      if (status === 'complete' && result.info === 'OK') {
        const address = result.regeocode.formattedAddress
        setCurrentAddress(address)
      } else {
        setCurrentAddress('未知位置')
      }
    })
  }, [])

  /**
   * 搜索地址
   */
  const handleSearch = useCallback(async () => {
    if (!searchKeyword.trim()) {
      message.warning('请输入搜索关键词')
      return
    }

    setLoading(true)
    try {
      const AMap = await AMapLoader.load({
        key: AMAP_CONFIG.key,
        version: AMAP_CONFIG.version,
        plugins: ['AMap.PlaceSearch']
      })

      const placeSearch = new AMap.PlaceSearch({
        city: AMAP_CONFIG.city,
        pageSize: 1
      })

      placeSearch.search(searchKeyword, (status: string, result: any) => {
        if (status === 'complete' && result.poiList && result.poiList.pois.length > 0) {
          const poi = result.poiList.pois[0]
          const lngLat: [number, number] = [poi.location.lng, poi.location.lat]
          
          // 更新地图中心和标记
          if (mapInstance.current && markerInstance.current) {
            mapInstance.current.setCenter(lngLat)
            markerInstance.current.setPosition(lngLat)
          }
          
          setCurrentPosition(lngLat)
          setCurrentAddress(poi.address || poi.name)
          message.success('搜索成功')
        } else {
          message.warning('未找到相关地址')
        }
        setLoading(false)
      })
    } catch (error) {
      console.error('搜索失败:', error)
      message.error('搜索失败')
      setLoading(false)
    }
  }, [searchKeyword])

  /**
   * 定位到当前位置
   */
  const handleLocate = useCallback(async () => {
    setLoading(true)
    try {
      const AMap = await AMapLoader.load({
        key: AMAP_CONFIG.key,
        version: AMAP_CONFIG.version,
        plugins: ['AMap.Geolocation']
      })

      const geolocation = new AMap.Geolocation({
        enableHighAccuracy: true,
        timeout: 10000
      })

      geolocation.getCurrentPosition((status: string, result: any) => {
        if (status === 'complete') {
          const lngLat: [number, number] = [result.position.lng, result.position.lat]
          
          // 更新地图中心和标记
          if (mapInstance.current && markerInstance.current) {
            mapInstance.current.setCenter(lngLat)
            markerInstance.current.setPosition(lngLat)
          }
          
          setCurrentPosition(lngLat)
          reverseGeocode(lngLat)
          message.success('定位成功')
        } else {
          message.error('定位失败，请检查浏览器定位权限')
        }
        setLoading(false)
      })
    } catch (error) {
      console.error('定位失败:', error)
      message.error('定位失败')
      setLoading(false)
    }
  }, [reverseGeocode])

  /**
   * 确认选择
   */
  const handleConfirm = useCallback(() => {
    onSelect(currentPosition, currentAddress)
    onClose()
  }, [currentPosition, currentAddress, onSelect, onClose])

  /**
   * 初始化地图
   */
  useEffect(() => {
    if (visible && mapRef.current && !mapInstance.current) {
      initMap()
    }
  }, [visible, initMap])

  /**
   * 更新中心点
   */
  useEffect(() => {
    if (visible && mapInstance.current && center) {
      mapInstance.current.setCenter(center)
      if (markerInstance.current) {
        markerInstance.current.setPosition(center)
      }
      setCurrentPosition(center)
      reverseGeocode(center)
    }
  }, [visible, center, reverseGeocode])

  /**
   * 清理资源
   */
  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.destroy()
        mapInstance.current = null
      }
    }
  }, [])

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={onClose}
      onOk={handleConfirm}
      width={800}
      okText="确定"
      cancelText="取消"
      className="map-selector-modal"
    >
      <div className="map-selector">
        {/* 搜索栏 */}
        <div className="map-selector__search">
          <Space.Compact style={{ width: '100%' }}>
            <Input
              placeholder="搜索地址或地点"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<EnvironmentOutlined />}
            />
            <Button type="primary" onClick={handleSearch} loading={loading}>
              搜索
            </Button>
            <Button icon={<AimOutlined />} onClick={handleLocate} loading={loading}>
              定位
            </Button>
          </Space.Compact>
        </div>

        {/* 地图容器 */}
        <div ref={mapRef} className="map-selector__container" />

        {/* 当前地址显示 */}
        <div className="map-selector__info">
          <div className="map-selector__info-label">当前位置:</div>
          <div className="map-selector__info-address">{currentAddress || '加载中...'}</div>
          <div className="map-selector__info-coord">
            经度: {currentPosition[0].toFixed(6)}, 纬度: {currentPosition[1].toFixed(6)}
          </div>
        </div>
      </div>
    </Modal>
  )
}

// 同时支持默认导出和命名导出
export default MapSelector

