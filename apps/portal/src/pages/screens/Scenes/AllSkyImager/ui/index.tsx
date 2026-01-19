import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import Photovoltaic2DLayout from '@/components/layout/Photovoltaic2D'
import Photovoltaic2DHeader from '@/components/header/Photovoltaic2D'
import { IotChart, useAllSkyImagerHistoryRecordsController, useAllSkyImagerDayData, useIotRealtime, iotService } from '@shared'
import { temperatureLine, humilityArea, rose, relevant, contrast } from '../config/chartConfig'
import { realtimeGroupsConfig } from '../config/realtimeGroupsConfig'
import { SurroundFrame } from '@shared/components/Screen/SurroundFrame'
import {
  PowerGenerationStatus,
  WeatherDisplay,
} from '../components'
import { StationDeviceInfo, GPSAlarmInfo } from "../components"
import HistoryRecordsModal from '../../../../../components/HistoryRecordsModal'
import styles from './style.module.scss'

import { Center } from "./center"

type DeviceAttr = import('@shared/services/api/modules/iot').DeviceAttr

type ExtraContentContext = {
  deviceData: any
  deviceUpdateTime: Date | null
}

type ExtraContentRenderer = (
  groupTitle: string,
  groupIndex: number,
  context: ExtraContentContext
) => ReactNode

export default function PhotovoltaicUI() {
  const [latestData, setLatestData] = useState<Record<string, any>>({})
  const [deviceUpdateTime, setDeviceUpdateTime] = useState<Date | null>(null)

  // WebSocket 实时数据：用于在 /skydata/getOne 的基础上增量更新 latestData
  const { realtimeMap, connect } = useIotRealtime({
    onRealtimeData: (data) => {
      setLatestData((prev) => {
        const merged = { ...prev }
        Object.keys(data || {}).forEach((key) => {
          const attr = data[key]
          if (attr && typeof attr.value !== 'undefined') {
            merged[key] = attr.value
          }
        })
        return merged
      })

      // 每次收到实时数据推送时，更新设备数据的更新时间
      setDeviceUpdateTime(new Date())
    },
  })

  // 初始化：获取最新数据
  useEffect(() => {
    const initializeLatestData = async () => {
      try {
        const response = await iotService.getAllSkyImagerLatest({
          sn: "Hy0251213130535"
        })
        if (response?.data) {
          const normalized = { ...response.data }

          // skydata/getOne 接口的薄云量、厚云量、总云量可能自带百分号，这里统一去掉百分号，交给 unit 显示
          const percentFields = ['thinCloudCover', 'thickCloudCover', 'totalCloudCover']
          percentFields.forEach((field) => {
            const value = normalized[field]
            if (typeof value === 'string' && value.includes('%')) {
              const num = parseFloat(value.replace('%', ''))
              if (!Number.isNaN(num)) {
                normalized[field] = num.toFixed(1)
              }
            }
          })

          setLatestData(normalized)
          // 首次从 /skydata/getOne 获取数据时，记录一次更新时间
          setDeviceUpdateTime(new Date())
        }
      } catch (error) {
        console.error('Failed to fetch latest data:', error)
      }
    }
    
    initializeLatestData()
  }, [])

  // 字段定义和中文标签
  const fieldMetadata = [
    { field: 'thinCloudCover', name: '薄云量', unit: '%' },
    { field: 'thickCloudCover', name: '厚云量', unit: '%' },
    { field: 'illuminance', name: '光照度', unit: 'cd/m²' },
    { field: 'totalCloudCover', name: '总云量', unit: '%' },
    { field: 'longitude', name: '经度', unit: '°' },
    { field: 'latitude', name: '纬度', unit: '°' },
    { field: 'altitude', name: '海拔', unit: 'm' },
    { field: 'sunriseTime', name: '日出时间', unit: '' },
    { field: 'sunsetTime', name: '日落时间', unit: '' },
    { field: 'azimuth', name: '方位角', unit: '°' },
    { field: 'altitudeAngle', name: '高度角', unit: '°' },
    { field: 'temperature', name: '温度', unit: '°C' },
    { field: 'humidity', name: '湿度', unit: '%' },
    { field: 'rainfall', name: '降雨量', unit: 'mm' },
  ]

  // 基于 API 数据构建 deviceData 及属性映射
  const deviceData = useMemo(() => {
    const attrs = fieldMetadata.map(meta => ({
      field: meta.field,
      name: meta.name,
      unit: meta.unit,
      value: latestData[meta.field],
    }))
    
    return {
      uid: 'demo1',
      id: 'demo1',
      name: 'AllSkyImager',
      status: 'online',
      attrs,
    }
  }, [latestData])

  const latestAttrMap = useMemo(() => {
    const map: Record<string, DeviceAttr> = {}
    fieldMetadata.forEach(meta => {
      map[meta.field] = {
        field: meta.field,
        name: meta.name,
        unit: meta.unit,
        value: latestData[meta.field] ?? 0,
      }
    })
    return map
  }, [fieldMetadata, latestData])

  // 通过 WebSocket 连接实时数据：ws/iot/realtime?type=3&uid=demo1
  const connectedRef = useRef(false)

  useEffect(() => {
    if (!connectedRef.current) {
      const panelData: Record<string, DeviceAttr> = {}
      fieldMetadata.forEach((meta) => {
        panelData[meta.field] = {
          field: meta.field,
          name: meta.name,
          unit: meta.unit,
          value: latestData[meta.field] ?? 0,
        }
      })

      connect('Hy0251213130535', panelData)
      connectedRef.current = true
    }
  }, [connect, fieldMetadata, latestData])

  const keyPoint = 'Hy0251213130535'

  // ========================================
  // 当天数据管理 - 使用 AllSkyImager 专用接口
  // ========================================
  // 只请求实际的字段数据（不包括 mixed 图表的虚拟字段）
  const chartFields = useMemo(() => [
    temperatureLine.field,      // a1: 薄云量
    humilityArea.field,         // a2: 厚云量
    rose.field,                 // a3: 光照度
    // relevant.field 是 mixed 图表，使用 compareFields 中的字段
    // contrast.field 是 bar 图表，使用 fields 中的字段
  ], [])

  // 获取 mixed 和 bar 图表需要的额外字段
  const extraFields = useMemo(() => {
    const fields = new Set<string>()
    // mixed 图表的字段
    if (relevant.compareFields) {
      fields.add(relevant.compareFields.upper)  // a3
      fields.add(relevant.compareFields.lower)  // a4
    }
    // bar 图表的字段
    if (contrast.fields) {
      contrast.fields.forEach(f => fields.add(f))  // a1, a2
    }
    return Array.from(fields)
  }, [])

  const allChartFields = useMemo(() => {
    const combined = new Set([...chartFields, ...extraFields])
    return Array.from(combined)
  }, [chartFields, extraFields])

  const { dayData: chartsData } = useAllSkyImagerDayData({
    deviceData,
    fields: allChartFields,
    autoFetch: true,
  })

  // 针对 mixed 和 bar 图表构建有效的数据映射
  const effectiveDataMap = useMemo(() => {
    const map: Record<string, any> = { ...chartsData }

    // mixed 图表：使用 compareFields 中的实际字段构建对比数据
    if (relevant.compareFields) {
      const upperField = relevant.compareFields.upper
      const lowerField = relevant.compareFields.lower

      const upperData = chartsData[upperField]
      const lowerData = chartsData[lowerField]

      const compareData: any = {}

      if (upperData) {
        compareData[upperField] = {
          name: upperData.name,
          unit: upperData.unit,
          currentValue: upperData.currentValue,
          statistics: upperData.statistics,
        }
      }

      if (lowerData) {
        compareData[lowerField] = {
          name: lowerData.name,
          unit: lowerData.unit,
          currentValue: lowerData.currentValue,
          statistics: lowerData.statistics,
        }
      }

      if (Object.keys(compareData).length > 0) {
        map[relevant.field] = {
          field: relevant.field,
          name:
            relevant.displayOptions?.title ||
            `${compareData[upperField]?.name || upperField} vs ${
              compareData[lowerField]?.name || lowerField
            }`,
          unit: '',
          currentValue: 0,
          statistics: [{ name: '对比数据', data: [] }],
          compareData,
        }
      }
    }

    // bar 图表：使用 fields 中的实际字段构建 compareData，以便图例显示中文名称
    if (Array.isArray(contrast.fields) && contrast.fields.length) {
      const compareData: any = {}

      contrast.fields.forEach((field) => {
        const src = chartsData[field]
        if (src) {
          compareData[field] = {
            name: src.name,
            unit: src.unit,
            currentValue: src.currentValue,
            statistics: [],
          }
        }
      })

      if (Object.keys(compareData).length > 0) {
        const base = chartsData[contrast.field] || {
          field: contrast.field,
          name: contrast.displayOptions?.title || '对比',
          unit: '',
          currentValue: 0,
          statistics: [{ name: '暂无数据', data: [] }],
        }

        map[contrast.field] = {
          ...base,
          compareData,
        }
      }
    }

    return map
  }, [chartsData])

  // 玫瑰图专用实时数据：直接使用 latestAttrMap 的当前值，而不是 dayList 统计
  const roseRealtimeData = useMemo(() => {
    const compareData: Record<string, any> = {}

    if (Array.isArray(rose.fields)) {
      rose.fields.forEach((field) => {
        const attr = latestAttrMap[field]
        if (attr) {
          const raw = attr.value
          let numeric = 0
          if (typeof raw === 'number') {
            numeric = raw
          } else if (typeof raw === 'string') {
            const cleaned = raw.includes('%') ? raw.replace('%', '') : raw
            const n = parseFloat(cleaned)
            numeric = Number.isNaN(n) ? 0 : n
          }

          compareData[field] = {
            name: attr.name,
            unit: attr.unit,
            currentValue: numeric,
            statistics: [],
          }
        }
      })
    }

    return {
      name: rose.displayOptions?.title || '实时数据',
      unit: '',
      currentValue: 0,
      statistics: [{ name: '实时', data: [] }],
      compareData,
    }
  }, [latestAttrMap])

  // 用于存储从 ScreenLayout 获取的设备数据
  // 历史记录控制器 - 使用 AllSkyImager 专用接口
  const history = useAllSkyImagerHistoryRecordsController({
    uid: deviceData?.uid,
    keyPoint: keyPoint,
    deviceName: deviceData?.name,
    defaultRangeHours: 24,
  })

  // ========================================
  // 主题色配置
  // ========================================
  const THEMES = ["blue", "cyan", "yellow", "orange", "green", "purple"] as const

  // 云量信息卡片数据：云况固定为“多云”，三项云量来自 latestAttrMap
  const cloudStats = useMemo(
    () => {
      const getAttr = (field: string) => latestAttrMap[field]

      const condition = (latestData as any)?.cloudState ?? '--'

      return [
        {
          key: 'condition',
          label: '云况',
          value: condition,
          unit: '',
        },
        ...['thinCloudCover', 'thickCloudCover', 'totalCloudCover'].map((field) => {
          const attr = getAttr(field)
          return {
            key: field,
            label: attr?.name || field,
            value: attr?.value ?? '--',
            unit: attr?.unit || '',
          }
        }),
      ]
    },
    [latestAttrMap, latestData],
  )

  // 基于配置和 latestAttrMap 生成分组数据
  const realtimeGroups = useMemo(() => {
    return realtimeGroupsConfig.map(groupConfig => {
      const groupData: Record<string, DeviceAttr> = {}
      groupConfig.fields.forEach(field => {
        if (latestAttrMap[field]) {
          groupData[field] = latestAttrMap[field]
        }
      })
      return {
        title: groupConfig.title,
        data: groupData,
      }
    })
  }, [latestAttrMap])

  // 渲染底部卡片额外内容 - 使用 useCallback 避免每次渲染都创建新函数
  const renderExtraContent = useCallback<ExtraContentRenderer>((groupTitle, groupIndex, context) => {
    const { deviceData } = context
    
    switch (groupTitle) {
      case '云量数据':
        return (
          <PowerGenerationStatus
            deviceData={deviceData}
            deviceUpdateTime={deviceUpdateTime}
            statusUpdateTime={null}
          />
        )
      case 'GPS信息':
        return <StationDeviceInfo realtimeMap={latestAttrMap} />
      case '太阳信息':
        return <GPSAlarmInfo realtimeMap={latestAttrMap} />
      case '环境数据':
        return <WeatherDisplay city='漳州' />
      default:
        return <div>设备状态</div>
    }
  }, [latestAttrMap, deviceUpdateTime])

  return (
    <>
      <Photovoltaic2DLayout
        header={<Photovoltaic2DHeader title="全天空成像仪智慧大屏" />}
        leftSection={
          <div className={styles.columnSection}>
            <div className={styles.columnItem1}>
              <IotChart
                config={ temperatureLine }
                data={ effectiveDataMap?.[temperatureLine.field] }
              />
            </div>
            <div className={styles.columnItem2}>
              <IotChart
                config={ humilityArea }
                data={ effectiveDataMap?.[humilityArea.field] }
              />
            </div>
            <div className={styles.columnItem3}>
              <IotChart
                config={ rose }
                data={ roseRealtimeData }
              />
            </div>
          </div>
        }
        centerSection={ (() => {
          const portalBase = import.meta.env.VITE_PORTAL_URL || ''

          const buildImageUrl = (path?: string) => {
            if (!portalBase || !path) return ''
            const normalizedPath = path.startsWith('/') ? path : `/${path}`
            return `${portalBase}/api${normalizedPath}`
          }

          const imageUrls = [
            buildImageUrl(latestData.image1Url),
            buildImageUrl(latestData.image2Url),
          ].filter(Boolean)

          return (
            <Center
              realtimeMap={realtimeMap}
              onHistoryClick={history.actions.open}
              imageUrls={imageUrls}
            />
          )
        })() }
        rightSection={
          <div className={styles.rightSection}>
            <div className={styles.columnSection}>
              <div className={styles.columnItem1}>
                <div className={styles.imageStatsCard}>
                  <div className={styles.imageStatsHeader}>
                    <div className={styles.cloudConditionBlock}>
                      <span className={styles.cloudConditionLabel}>云况</span>
                      <span className={styles.cloudConditionValue}>{cloudStats[0]?.value ?? '多云'}</span>
                    </div>
                    <p className={styles.imageStatsTitle}>云量信息</p>
                  </div>
                  <div className={styles.imageStatsBody}>
                    <div className={styles.cloudAmountsRow}>
                      {cloudStats.slice(1).map((stat) => (
                        <div key={stat.key} className={styles.imageStatItem}>
                          <span className={styles.imageStatLabel}>{stat.label}</span>
                          <span className={styles.imageStatValue}>
                            {stat.value}
                            {stat.unit ? <small>{stat.unit}</small> : null}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className={styles.columnItem2}>
                <IotChart
                  config={ relevant }
                  data={ effectiveDataMap?.[relevant.field] }
                />
              </div>
              <div className={styles.columnItem3}>
                <IotChart
                  config={ contrast }
                  data={ effectiveDataMap?.[contrast.field] }
                />
              </div>
            </div>
          </div>
        }
        bottomSection={
          realtimeGroups.map((group, index) => {
            const theme = THEMES[index % THEMES.length]
            
            return (
              <SurroundFrame
                key={group.title}
                data={group.data}
                title={group.title}
                theme={theme}
              >
                {renderExtraContent?.(group.title, index, {
                  deviceData,
                  deviceUpdateTime,
                })}
              </SurroundFrame>
            )
          })
        }
      />

      <HistoryRecordsModal controller={history} enableImageTab />
    </>
  )
}
