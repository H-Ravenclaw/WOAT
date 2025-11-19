import { useEffect, useMemo, useState, useRef, memo } from 'react'
import { 
  useIotDeviceManager, 
  useIotChartsData, 
  useRealtimeCompareDataInjector,
  useHistoryRecordsController 
} from '@woat/shared'
import { IotChart } from '@woat/shared'
import type { DeviceAttr } from '@woat/shared'
import { SurroundFrame, DataOverlay } from '../index'
import type { ScreenLayoutProps } from './types'
import styles from './style.module.scss'

/**
 * 视频播放器组件
 */
const VideoPlayer = memo(({ src, className }: { src: string; className: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    
    // 只在首次加载时设置
    if (!video.src) {
      video.src = src
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.preload = 'auto'
      video.play().catch(() => {})
    }
  }, [src])
  
  return (
    <div className={className}>
      <video
        ref={videoRef}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          borderRadius: '8px'
        }}
      />
    </div>
  )
}, (prevProps, nextProps) => {
  return prevProps.src === nextProps.src && prevProps.className === nextProps.className
})

VideoPlayer.displayName = 'VideoPlayer'

/**
 * 大屏页面通用容器组件
 * 封装了通用的数据管理、图表渲染和布局逻辑
 * 
 * @example
 * ```tsx
 * <ScreenLayout
 *   title="光伏智慧气象可视化大屏"
 *   formatConfig={routineBFormatConfig}
 *   chartConfig={chartConfig}
 *   realtimeGroupsConfig={realtimeGroupsConfig}
 *   dataPointsConfig={dataPointsConfig}
 *   centerContent={<img src="/center-image.png" />}
 *   renderExtraContent={(title) => <WeatherDisplay />}
 * />
 * ```
 */
export function ScreenLayout({
  title,
  subtitle,
  formatConfig,
  chartConfig,
  realtimeGroupsConfig,
  dataPointsConfig,
  headerContent,
  centerContent,
  renderExtraContent,
  className,
  showHeader = true,
  showHistoryButton = true,
  onDeviceDataReady,
  onError,
}: ScreenLayoutProps) {
  // ========================================
  // 状态管理
  // ========================================
  const [deviceUpdateTime, setDeviceUpdateTime] = useState<Date | null>(null)
  const [statusUpdateTime, setStatusUpdateTime] = useState<Date | null>(null)

  // ========================================
  // 视频配置 - 完全隔离，只初始化一次
  // ========================================
  // 关键：使用 useRef 存储，只在首次渲染时计算，之后永不变化
  const videoConfigsRef = useRef<Array<{ field: string; videoSrc: string }> | null>(null)
  
  if (videoConfigsRef.current === null) {
    videoConfigsRef.current = chartConfig.right
      .filter(config => config.contentType === 'video' && config.videoSrc)
      .map(config => ({
        field: config.field || '',
        videoSrc: config.videoSrc!
      }))
  }
  
  const videoConfigs = videoConfigsRef.current

  // ========================================
  // 设备数据管理
  // ========================================
  const {
    deviceData,
    keyPoint,
    loading: deviceLoading,
    error: deviceError,
    isConnected,
    realtimeMap,
  } = useIotDeviceManager({
    autoConnect: true,
    formatConfig,
    onStatusChange: () => {
      setStatusUpdateTime(new Date())
    },
    onError: (error) => {
      console.error('IoT device error:', error)
      onError?.(error)
    }
  })

  // 设备数据就绪回调（等待 deviceData 和 keyPoint 都准备好）
  useEffect(() => {
    if (deviceData && keyPoint && !deviceUpdateTime) {
      setDeviceUpdateTime(new Date())
      onDeviceDataReady?.(deviceData, keyPoint)
    }
  }, [deviceData, deviceUpdateTime, keyPoint, onDeviceDataReady])

  // ========================================
  // 图表数据管理
  // ========================================
  
  // 合并所有字段配置
  const allFields = useMemo(() => [
    ...chartConfig.left,
    ...chartConfig.right
  ], [chartConfig])

  // 统一获取所有图表数据
  const {
    chartsData,
    loading: chartsLoading,
    error: chartsError,
    refetch
  } = useIotChartsData({
    deviceData,
    fields: allFields,
    autoFetch: true,
    onError: (error) => {
      console.error('Charts data error:', error)
      onError?.(error)
    }
  })

  // 实时数据注入
  const { effectiveDataMap } = useRealtimeCompareDataInjector({
    chartConfigs: chartConfig,
    chartsData,
    deviceData,
    realtimeMap,
  })
  
  // 缓存图表配置，分离视频和图表
  // 注意：图表配置依赖 effectiveDataMap（会频繁变化），但视频不依赖
  const chartConfigs = useMemo(() => {
    return chartConfig.right.filter(config => config.contentType !== 'video')
  }, [chartConfig.right])

  // ========================================
  // 实时数据分组
  // ========================================
  const realtimeGroups = useMemo(() => {
    if (!realtimeMap) return []
    
    return realtimeGroupsConfig.map((groupConfig) => {
      const groupData: Record<string, DeviceAttr> = {}
      
      groupConfig.fields.forEach((field) => {
        if (realtimeMap[field]) {
          groupData[field] = realtimeMap[field]
        }
      })
      
      return {
        title: groupConfig.title,
        data: groupData
      }
    }).filter((group) => Object.keys(group.data).length > 0)
  }, [realtimeMap, realtimeGroupsConfig])

  // ========================================
  // 历史记录管理
  // ========================================
  const history = useHistoryRecordsController({
    uid: deviceData?.uid,
    keyPoint,
    defaultRangeHours: 24,
  })

  // ========================================
  // 主题色配置
  // ========================================
  const THEMES = ["blue", "cyan", "yellow", "orange", "green", "purple"] as const

  // ========================================
  // 渲染
  // ========================================
  
  if (deviceLoading) {
    return <div className={styles.loading}>加载设备数据中...</div>
  }

  if (deviceError) {
    return <div className={styles.error}>设备数据加载失败: {deviceError.message}</div>
  }

  return (
    <div className={`${styles.screenLayout} ${className || ''}`}>
      {/* 头部 */}
      {showHeader && (
        <div className={styles.header}>
          {headerContent || (
            <div className={styles.defaultHeader}>
              {title && <h1 className={styles.title}>{title}</h1>}
              {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
          )}
        </div>
      )}

      {/* 主内容区 */}
      <div className={styles.content}>
        {/* 左侧图表 */}
        <div className={styles.leftSection}>
          {chartConfig.left.map((config, index) => {
            const chartData = effectiveDataMap?.[config.field]
            return (
              <div key={config.field || index} className={styles.chartBlock}>
                <IotChart
                  config={config}
                  data={chartData}
                />
              </div>
            )
          })}
        </div>

        {/* 中间内容区 */}
        <div className={styles.centerSection}>
          <div className={styles.centerContent}>
            {centerContent}
            {dataPointsConfig && (
              <DataOverlay
                realtimeMap={realtimeMap}
                dataPoints={dataPointsConfig}
              />
            )}
          </div>
        </div>

        {/* 右侧图表 */}
        <div className={styles.rightSection}>
          {/* 视频 - 使用稳定的 key，不会因为数据更新而重新渲染 */}
          {videoConfigs.map((videoConfig, index) => (
            <VideoPlayer
              key={videoConfig.field || `video-${index}`}
              src={videoConfig.videoSrc}
              className={styles.chartBlock}
            />
          ))}
          {/* 图表 */}
          {chartConfigs.map((config, index) => {
            const chartData = effectiveDataMap?.[config.field]
            return (
              <div key={config.field || index} className={styles.chartBlock}>
                <IotChart
                  config={config}
                  data={chartData}
                />
              </div>
            )
          })}
        </div>
      </div>

      {/* 底部数据卡片 */}
      <div className={styles.bottomSection}>
        {realtimeGroups.map((group, index) => {
          const theme = THEMES[index % THEMES.length]
          
          return (
            <SurroundFrame
              key={index}
              data={group.data}
              title={group.title}
              theme={theme}
            >
              {renderExtraContent?.(group.title, index, {
                deviceData,
                realtimeMap: realtimeMap || {},
                deviceUpdateTime,
                statusUpdateTime
              })}
            </SurroundFrame>
          )
        })}
      </div>

      {/* 历史记录功能（通过 history.actions.open() 触发） */}
      {/* 注意：需要在页面中使用 HistoryRecordsModal 组件来展示 */}
    </div>
  )
}

export default ScreenLayout
