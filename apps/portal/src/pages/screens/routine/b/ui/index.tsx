import { useEffect, useMemo, useState } from 'react'
import { useIotDeviceManager, useIotChartsData, useRealtimeCompareDataInjector, useHistoryRecordsController, useWeatherData } from '@woat/shared'
import { IotChart } from '@woat/shared'
import { DeviceAttr, DeviceData } from '@woat/shared'
import Header from "./header"
import styles from './style.module.scss'
import { photovoltaicChartConfig } from '../config/chartConfig'
import { routineBFormatConfig } from '../config/formatConfig'
import { realtimeGroupsConfig, RealtimeGroupConfig } from '../config/realtimeGroupsConfig'
import HistoryRecordsModal from '../../../../../components/HistoryRecordsModal'
import SurroundFrame from './surroundFrame'
import DataOverlay from './dataOverlay'
import { centerImageDataPoints } from '../config/dataPointsConfig'
import { Popover } from 'antd'

export default function PhotovoltaicUI() {
  const [deviceUpdateTime, setDeviceUpdateTime] = useState<Date | null>(null)
  const [statusUpdateTime, setStatusUpdateTime] = useState<Date | null>(null)

  const {
    deviceData,
    keyPoint,
    loading: deviceLoading,
    error: deviceError,
    isConnected,
    realtimeMap,
  } = useIotDeviceManager({
    autoConnect: true,
    formatConfig: routineBFormatConfig,
    onStatusChange: (status) => {
      // 记录 WebSocket type=2 状态更新时间
      setStatusUpdateTime(new Date())
    },
    onError: (error) => {
      console.error('IoT device error:', error)
    }
  })

  // 监听设备数据变化，记录首次获取时间
  useEffect(() => {
    if (deviceData && !deviceUpdateTime) {
      setDeviceUpdateTime(new Date())
    }
  }, [deviceData, deviceUpdateTime])

  // 合并所有字段配置
  const allFields = useMemo(() => [
    ...photovoltaicChartConfig.left,
    ...photovoltaicChartConfig.right
  ], [])

  // 统一获取所有图表数据
  console.log("deviceData", deviceData)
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
    }
  })

  // 将 realtimeMap 根据配置文件分组
  const realtimeGroups = useMemo(() => {
    if (!realtimeMap) return []
    
    return realtimeGroupsConfig.map((groupConfig: RealtimeGroupConfig) => {
      const groupData: Record<string, DeviceAttr> = {}
      
      // 按配置文件中的field顺序处理
      groupConfig.fields.forEach((field: string) => {
        if (realtimeMap[field]) {
          groupData[field] = realtimeMap[field]
        }
      })
      
      return {
        title: groupConfig.title,
        data: groupData
      }
    }).filter((group: { title: string; data: Record<string, DeviceAttr> }) => Object.keys(group.data).length > 0)
  }, [realtimeMap])

  // 使用可复用的注入器，得到各图表的最终数据（包含多字段 compareData）
  const { effectiveDataMap } = useRealtimeCompareDataInjector({
    chartConfigs: photovoltaicChartConfig,
    chartsData,
    deviceData,
    realtimeMap,
  })

  // 历史数据：使用 headless 控制器统一管理
  const history = useHistoryRecordsController({
    uid: deviceData?.uid,
    keyPoint,
    defaultRangeHours: 24,
    onError: (e) => console.error('Records error:', e)
  })

  const loading = deviceLoading || chartsLoading
  const error = deviceError || chartsError

  // 设备状态组件
  const PowerGenerationStatus = ({ 
    deviceData, 
    deviceUpdateTime, 
    statusUpdateTime 
  }: { 
    deviceData: DeviceData | null
    deviceUpdateTime: Date | null
    statusUpdateTime: Date | null
  }) => {
    const [currentTime, setCurrentTime] = useState(new Date())
    
    // 每秒更新时间
    useEffect(() => {
      const timer = setInterval(() => {
        setCurrentTime(new Date())
      }, 1000)
      
      return () => clearInterval(timer)
    }, [])
    
    // DeviceData 已经是选中的设备，直接使用其 status
    const isOnline = deviceData?.status === 'online'
    const deviceName = deviceData?.name || '未知设备'
    
    const formatTime = (date: Date) => {
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      })
    }
    
    return (
      <div>
        <div className={ styles.extraHead }>
          <svg viewBox="0 0 1024 1024" version="1.1"><path d="M802.133333 674.133333v-89.6a42.666667 42.666667 0 0 0-42.666666-42.666666H285.866667a102.4 102.4 0 0 1-102.4-102.4V349.866667a102.4 102.4 0 0 1 102.4-102.4h204.8v59.733333H285.866667a42.666667 42.666667 0 0 0-42.666667 42.666667v89.6a42.666667 42.666667 0 0 0 42.666667 42.666666h473.6a102.4 102.4 0 0 1 102.4 102.4v89.6a102.4 102.4 0 0 1-102.4 102.4H554.666667v-59.733333h204.8a42.666667 42.666667 0 0 0 42.666666-42.666667z" fill="#00FFFF"></path><path d="M823.466667 366.933333V426.666667h-281.6V366.933333h281.6z m12.8-12.8V200.533333a12.8 12.8 0 0 0-12.8-12.8h-281.6a12.8 12.8 0 0 0-12.8 12.8v153.6a12.8 12.8 0 0 0 12.8 12.8V426.666667l-7.424-0.384A72.533333 72.533333 0 0 1 469.333333 354.133333V200.533333a72.533333 72.533333 0 0 1 65.109334-72.149333L541.866667 128h281.6A72.533333 72.533333 0 0 1 896 200.533333v153.6a72.533333 72.533333 0 0 1-72.533333 72.533334V366.933333a12.8 12.8 0 0 0 12.8-12.8zM482.133333 836.266667V896H200.533333v-59.733333h281.6z m12.8-12.8v-153.6a12.8 12.8 0 0 0-12.8-12.8H200.533333a12.8 12.8 0 0 0-12.8 12.8v153.6a12.8 12.8 0 0 0 12.8 12.8V896l-7.424-0.384A72.533333 72.533333 0 0 1 128 823.466667v-153.6a72.533333 72.533333 0 0 1 65.109333-72.149334L200.533333 597.333333h281.6a72.533333 72.533333 0 0 1 72.533334 72.533334v153.6a72.533333 72.533333 0 0 1-72.533334 72.533333v-59.733333a12.8 12.8 0 0 0 12.8-12.8z" fill="#005FFF" p-id="965"></path></svg>
          <span className={ styles.extraHeadTitle }>设备状态</span>
        </div>
        <div className={ styles.deviceStatus }>
          <div>
            <div className={ styles.deviceName }>{deviceName}</div>
            <div className={styles.statusIndicator}>
              <div className={`${styles.statusDot} ${isOnline ? styles.online : styles.offline}`}></div>
              <span style={{ color: isOnline ? '#00ff88' : '#ff6666' }}>
                {isOnline ? '设备在线' : '设备离线'}
              </span>
            </div>
          </div>
          <div className={ styles.deviceCount }>共 1 台</div>
        </div>
        <div className={styles.timeInfo}>
          <div className={styles.timeItem}>
            <span className={styles.timeLabel}>更新时间:</span>
            <span className={styles.timeValue}>{deviceUpdateTime ? formatTime(deviceUpdateTime) : '--'}</span>
          </div>
          <div className={styles.timeItem}>
            <span className={styles.timeLabel}>当前时间:</span>
            <span className={styles.timeValue}>{formatTime(currentTime)}</span>
          </div>
        </div>
      </div>
    )
  }

  // 格式化时分秒，不足两位补零
  const formatTimeUnit = (value: string | number | undefined): string => {
    if (value === undefined || value === null || value === '') {
      return '00'
    }
    const num = typeof value === 'string' ? parseInt(value, 10) : value
    return isNaN(num) ? '00' : num.toString().padStart(2, '0')
  }

  // 根据GPS状态值显示对应状态
  const getGpsStatusText = (value: string | number | undefined): string => {
    if (value === undefined || value === null || value === '') {
      return '数据错误'
    }
    
    const numValue = typeof value === 'string' ? parseInt(value, 10) : value
    
    if (isNaN(numValue)) {
      return '数据错误'
    }
    
    // 有效状态：49, 50, 65
    if (numValue === 49 || numValue === 50 || numValue === 65) {
      return '有效'
    }
    
    // 无效状态：86, 48
    if (numValue === 86 || numValue === 48) {
      return '无效'
    }
    
    // 其他情况
    return '数据错误'
  }

  // GPS 报警信息组件
  const GPSAlarmInfo = () => {
    console.log("realtimeMap", realtimeMap)
    return (
      <div>
        <div className={styles.extraHead}>
          <svg viewBox="0 0 1024 1024"><path d="M0 0h1024v1024H0z" fill="#D8D8D8" opacity=".01"></path><path d="M170.666667 170.666667h682.666666v682.666666H170.666667z" fill="#D8D8D8" opacity=".01" p-id="9270"></path><path d="M512 309.333333A245.333333 245.333333 0 0 1 757.333333 554.666667v114.474666a160 160 0 0 1 85.333334 141.525334 32 32 0 0 1-32 32H213.333333a32 32 0 0 1-32-32 160 160 0 0 1 85.333334-141.525334V554.666667A245.333333 245.333333 0 0 1 512 309.333333z m-170.666667 405.333334a96 96 0 0 0-88.448 58.624l-2.133333 5.376 522.410667-0.042667-2.048-5.333333a96.085333 96.085333 0 0 0-81.877334-58.453334L682.666667 714.666667H341.333333z m170.666667-341.333334A181.333333 181.333333 0 0 0 330.666667 554.666667v96h362.666666V554.666667a181.333333 181.333333 0 0 0-172.544-181.12L512 373.333333z" fill="#FFCE00" p-id="9271"></path><path d="M278.186667 278.186667a32 32 0 0 1 45.226666 0l30.208 30.165333a32.042667 32.042667 0 0 1-45.269333 45.269333l-30.165333-30.165333a32.042667 32.042667 0 0 1 0-45.269333z m422.4 0a32 32 0 0 1 45.226666 45.269333l-30.165333 30.165333a32 32 0 0 1-45.226667-45.269333l30.122667-30.165333zM512 181.333333a32 32 0 0 1 32 32v42.666667a32 32 0 0 1-64 0V213.333333a32 32 0 0 1 32-32z" fill="#D55413"></path></svg>
          <span className={`${styles.extraHeadTitle} ${styles.gpsAlarmInfoTitle}`}>GPS信息</span>
        </div>
        
        <div className={styles.gpsAlarmInfo}>
          <div className={styles.gpsStatus}>
            <div className={styles.gpsStatusItem}>
              <span className={styles.gpsLabel}>{ realtimeMap.hj019.name }</span>
              <span className={styles.gpsValue}>{ getGpsStatusText(realtimeMap.hj019.value) }</span>
            </div>
          </div>

          <div className={ styles.gpsTime }>
            <div className={ styles.gpsTimeLabel}>GPS 时间：</div>
            <div className={ styles.gpsTimeValue }>{ `${realtimeMap.hj022.value}年${realtimeMap.hj023.value}月${realtimeMap.hj024.value}日 ${formatTimeUnit(realtimeMap.hj025.value)}:${formatTimeUnit(realtimeMap.hj026.value)}:${formatTimeUnit(realtimeMap.hj027.value)}` }</div>
          </div>
          
          <div className={styles.locationInfo}>
            <div className={styles.locationItem}>
              <span className={styles.locationLabel}>{ realtimeMap.hj020.name }:</span>
              <span className={styles.locationValue}>{ realtimeMap.hj020.value }</span>
            </div>
            <div className={styles.locationItem}>
              <span className={styles.locationLabel}>{ realtimeMap.hj021.name }:</span>
              <span className={styles.locationValue}>{ realtimeMap.hj021.value }</span>
            </div>
            <div className={styles.locationItem}>
              <span className={styles.locationLabel}>{ realtimeMap.hj028.name }:</span>
              <span className={styles.locationValue}>{ realtimeMap.hj028.value }{ realtimeMap.hj028.unit }</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 天气信息组件
  const WeatherDisplay = () => {
    const { weatherData, loading, error } = useWeatherData()

    if (loading) {
      return (
        <div>
          <div className={styles.extraHead}>
            <svg viewBox="0 0 1024 1024" version="1.1">
              <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z" fill="#FF6955"/>
            </svg>
            <span className={styles.extraHeadTitle}>天气信息</span>
          </div>
          <div style={{ textAlign: 'center', color: '#00aaff', padding: '20px' }}>
            加载天气数据中...
          </div>
        </div>
      )
    }

    if (error) {
      return (
        <div>
          <div className={styles.extraHead}>
            <svg viewBox="0 0 1024 1024" version="1.1">
              <path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z" fill="#ff6666"/>
            </svg>
            <span className={styles.extraHeadTitle}>天气信息</span>
          </div>
          <div style={{ textAlign: 'center', color: '#ff6666', padding: '20px' }}>
            天气数据加载失败
          </div>
        </div>
      )
    }

    const getWeatherIcon = (wea: string) => {
      if (wea === '晴') return '☀️'
      if (wea === '多云') return '☁️'
      if (wea === '阴') return '☁️'
      if (wea.includes('雨')) return '🌧️'
      if (wea.includes('雪')) return '❄️'
      return '🌤️'
    }

    const formatDate = (dateStr: string) => {
      const date = new Date(dateStr)
      const today = new Date()
      const tomorrow = new Date(today)
      tomorrow.setDate(today.getDate() + 1)
      
      if (date.toDateString() === today.toDateString()) return '今天'
      if (date.toDateString() === tomorrow.toDateString()) return '明天'
      
      return `${date.getMonth() + 1}/${date.getDate()}`
    }
    
    return (
      <div>
        <div className={styles.extraHead}>
          <svg viewBox="0 0 1024 1024"><path d="M406.068966 17.655172c126.993655 0 236.57931 74.504828 287.479172 182.166069a397.982897 397.982897 0 0 0-84.356414-5.225931A246.872276 246.872276 0 0 0 406.068966 88.275862C269.559172 88.275862 158.896552 198.938483 158.896552 335.448276c0 43.202207 11.087448 83.809103 30.543448 119.137103a271.713103 271.713103 0 0 0-63.894069 30.296276A316.221793 316.221793 0 0 1 88.275862 335.448276C88.275862 159.938207 230.558897 17.655172 406.068966 17.655172z" fill="#FFCE00" p-id="1022"></path><path d="M626.758621 194.206897C846.141793 194.206897 1024 372.065103 1024 591.448276c0 210.484966-163.716414 382.746483-370.758621 396.358621V988.689655H247.172414v-1.271172C108.473379 974.106483 0 857.229241 0 715.034483c0-146.114207 114.511448-265.480828 258.683586-273.249104C317.775448 296.571586 460.305655 194.206897 626.758621 194.206897z m0 70.620689a326.708966 326.708966 0 0 0-302.662621 203.564138l-16.896 41.489655-44.720552 2.418759C155.188966 518.091034 70.62069 607.055448 70.62069 715.034483c0 104.801103 79.801379 192.158897 183.313655 202.098758l9.904552 0.935725h373.76l11.016827-0.706207c168.96-11.122759 301.673931-150.386759 304.710621-319.982345L953.37931 591.448276C953.37931 411.065379 807.141517 264.827586 626.758621 264.827586z" fill="#FF6955" p-id="1023"></path></svg>
          <span className={`${styles.extraHeadTitle} ${styles.weatherTitle}`}>7日天气 - {weatherData?.city}</span>
        </div>
        
        <div className={styles.weatherContent}>
          <div className={styles.weatherList}>
            <div className={styles.weatherScrollContainer}>
              {weatherData?.data?.map((dayWeather, index) => (
                <div key={index} className={`${styles.weatherDay} ${index === 0 ? styles.today : ''}`}>
                  <div className={styles.weatherDate}>
                    {formatDate(dayWeather.date)}
                  </div>
                  <div className={styles.weatherIcon}>
                    {getWeatherIcon(dayWeather.wea)}
                  </div>
                  <div className={styles.weatherDesc}>
                    {dayWeather.wea}
                  </div>
                  <div className={styles.weatherTemp}>
                    <span className={styles.tempHigh}>{dayWeather.tem_day}°</span>
                    <span className={styles.tempLow}>{dayWeather.tem_night}°</span>
                  </div>
                  <div className={styles.weatherWind}>
                    <span>{dayWeather.win}</span>
                    <span>{dayWeather.win_speed}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 风速风向
  const StationDeviceInfo = () => {
    return (
      <div>
        <div className={styles.extraHead}>
          <svg viewBox="0 0 1024 1024"><path d="M0 0h1024v1024H0z" fill="#0FEAE0" opacity=".01" p-id="9113"></path><path d="M170.666667 170.666667h682.666666v682.666666H170.666667z" fill="#0FEAE0" opacity=".01" p-id="9114"></path><path d="M810.666667 266.666667a32 32 0 0 1 29.269333 45.013333L760.32 490.666667l79.616 178.986666a32 32 0 0 1-25.002667 44.714667l-4.266666 0.298667h-213.333334A74.666667 74.666667 0 0 1 522.666667 640V298.666667a32 32 0 0 1 32-32h256zM586.666667 640a10.666667 10.666667 0 0 0 8.192 10.368l2.474666 0.298667h164.096l-65.365333-146.986667a32 32 0 0 1-1.706667-20.906667l1.706667-5.12 65.28-146.986666H586.666667V640z" fill="#FFCE00" p-id="9115"></path><path d="M512 181.333333c41.216 0 74.666667 33.450667 74.666667 74.666667v341.333333a32 32 0 0 1-32 32H245.333333V810.666667a32 32 0 0 1-64 0V256c0-41.216 33.450667-74.666667 74.666667-74.666667h256z m-256 64a10.666667 10.666667 0 0 0-10.666667 10.666667v309.333333h277.333334V256a10.666667 10.666667 0 0 0-8.192-10.368L512 245.333333H256z" fill="#0FEAE0" p-id="9116"></path></svg>
          <span className={`${styles.extraHeadTitle} ${styles.stationInfoTitle}`}>风速风向</span>
        </div>
        
        <div className={styles.stationInfo}>
          <div className={styles.alarmGrid}>
            <div className={styles.alarmItem}>
              <div className={styles.alarmIcon}>
                <div className={styles.iconPlaceholder}>
                  <svg viewBox="0 0 1182 1024">
                    <path d="M1010.192537 319.177172C973.265601 135.987457 801.475071 0 602.872374 0c-195.873315 0-363.007839 128.441518-405.072437 307.296331A287.387896 287.387896 0 0 0 0 575.417999c0 157.019755 134.221386 284.819066 299.108184 284.819066a70.642835 70.642835 0 0 0 14.128567-1.605519 380.186892 380.186892 0 0 0 379.865789-379.705237 32.110379 32.110379 0 0 0-64.220759 0 315.805582 315.805582 0 0 1-314.039511 315.484478h-1.766071a32.110379 32.110379 0 0 0-13.968015 1.926623C169.542803 796.016306 64.220759 696.955786 64.220759 575.417999c0-146.114207 114.511448-265.480828 258.683586-273.249104C317.775448 296.571586 460.305655 194.206897 626.758621 194.206897m0 70.620689a326.708966 326.708966 0 0 0-302.662621 203.564138l-16.896 41.489655-44.720552 2.418759C155.188966 518.091034 70.62069 607.055448 70.62069 715.034483c0 104.801103 79.801379 192.158897 183.313655 202.098758l9.904552 0.935725h373.76l11.016827-0.706207c168.96-11.122759 301.673931-150.386759 304.710621-319.982345L953.37931 591.448276C953.37931 411.065379 807.141517 264.827586 626.758621 264.827586z" fill="#0feae0" p-id="10797" data-spm-anchor-id="a313x.search_index.0.i35.78e23a816wcIjr"></path>
                    <path d="M826.521167 463.352775a32.110379 32.110379 0 0 0-32.11038 32.11038 465.600502 465.600502 0 0 1-464.476638 464.316086 32.110379 32.110379 0 1 0 0 64.220759 529.821261 529.821261 0 0 0 528.697397-528.536845 32.110379 32.110379 0 0 0-32.110379-32.11038z" fill="#1393ff" p-id="10798" data-spm-anchor-id="a313x.search_index.0.i34.78e23a816wcIjr"></path>
                  </svg>
                </div>
              </div>
              <div className={styles.alarmContent}>
                <div className={styles.alarmTitle}>{ realtimeMap.hj011.name }</div>
                <div><span className={styles.alarmCount}>{ realtimeMap.hj011.value }</span><span className={styles.alarmUnit}>{ realtimeMap.hj011.unit }</span></div>
              </div>
            </div>
            
            <div className={styles.alarmItem}>
              <div className={styles.alarmIcon}>
                <div className={styles.iconPlaceholder}>
                <svg viewBox="0 0 1025 1024">
                  <path d="M1024.219162 1024.073054l-734.705571-289.294428L0.949704-0.073054l729.372619 300.910038z" fill="#0feae0" p-id="9749"></path>
                  <path fill="#FFFFFF" d="M513.643718 511.890419m-438.324891 0a438.324891 438.324891 0 1 0 876.649783 0 438.324891 438.324891 0 1 0-876.649783 0Z"></path>
                  <path fill="#A0C2F9" d="M513.643718 511.890419m-365.270742 0a365.270743 365.270743 0 1 0 730.541485 0 365.270743 365.270743 0 1 0-730.541485 0Z"></path>
                  <path fill="#4185F4" d="M513.643718 511.890419m-219.162445 0a219.162446 219.162446 0 1 0 438.324891 0 219.162446 219.162446 0 1 0-438.324891 0Z"></path>
                  <path fill="#FFFFFF" d="M513.643718 511.890419m-73.054148 0a73.054149 73.054149 0 1 0 146.108297 0 73.054149 73.054149 0 1 0-146.108297 0Z"></path>
                </svg>
                </div>
              </div>
              <div className={styles.alarmContent}>
                <div className={styles.alarmTitle}>{ realtimeMap.hj010.name }</div>
                <div><span className={styles.alarmCount}>{ realtimeMap.hj010.value }</span><span className={styles.alarmUnit}>{ realtimeMap.hj010.unit }</span></div>
              </div>
            </div>
            
            <div className={styles.alarmItem}>
              <div className={styles.alarmIcon}>
                <div className={styles.iconPlaceholder}>
                  <svg viewBox="0 0 1024 1024">
                    <path fill="#1393ff" d="M805.628916 285.362892C708.410602 189.008193 576.894458 150.453976 459.874699 172.722892A334.959036 334.959036 0 0 1 641.542169 111.036145c-121.769639-34.236145-265.253012 3.084337-368.45494 107.334939C187.466024 304.670843 147.616386 418.051084 155.265542 524.337349A330.702651 330.702651 0 0 1 111.036145 370.120482c-34.236145 121.769639 3.084337 265.253012 107.334939 368.45494 88.643855 87.841928 205.848675 127.62988 314.60241 117.204819A334.218795 334.218795 0 0 1 357.783133 912.963855c121.769639 34.236145 265.253012-3.084337 368.454939-107.334939 97.896867-98.698795 136.080964-233.05253 111.467952-351.614458A337.056386 337.056386 0 0 1 912.963855 653.879518c34.236145-121.831325-3.084337-265.253012-107.334939-368.516626zM512 758.746988a246.746988 246.746988 0 1 1 246.746988-246.746988 246.746988 246.746988 0 0 1-246.746988 246.746988z" p-id="5398" data-spm-anchor-id="a313x.search_index.0.i0.78e23a816wcIjr"></path>
                    <path fill="#0feae0" d="M405.466988 481.156627c0-27.327229-17.765783-43.79759-42.193735-43.797591-22.94747 0-42.563855 15.668434-42.563855 44.167711h30.349879c0-11.165301 6.662169-14.002892 12.33735-14.002892 7.77253 0 11.843855 5.49012 11.843855 13.386025a21.405301 21.405301 0 0 1-6.662169 15.483373L320.771084 553.391807v30.16482h84.695904v-30.16482H357.783133l31.46024-36.641927c10.486747-12.213976 16.223614-20.356627 16.223615-35.593253zM522.61012 480.169639a34.421205 34.421205 0 0 0-26.278554 10.79518 27.080482 27.080482 0 0 0-22.577349-10.79518 29.794699 29.794699 0 0 0-21.590362 9.499759V481.156627h-27.635662v102.4h28.314217v-61.193254c0-11.782169 7.58747-14.064578 11.412048-14.064578s11.350361 2.28241 11.350361 14.064578v61.193254h28.375904v-61.193254c0-11.782169 7.58747-14.064578 11.350361-14.064578s11.412048 2.28241 11.412049 14.064578v61.193254H555.180723V518.168675a40.404819 40.404819 0 0 0-10.178313-29.239518 30.226506 30.226506 0 0 0-22.39229-8.759518zM575.660723 447.105542h28.314217v23.749398h-28.314217zM575.660723 485.289639h28.314217V583.556627h-28.314217zM653.015904 489.669398V481.156627h-27.635663v102.4H653.879518v-61.193254c0-11.782169 7.58747-14.064578 11.412048-14.064578s11.412048 2.28241 11.412048 14.064578v61.193254h28.314217V518.168675a39.664578 39.664578 0 0 0-9.314698-29.239518 27.142169 27.142169 0 0 0-20.911808-8.759518 29.918072 29.918072 0 0 0-21.775421 9.499759z" p-id="5399" data-spm-anchor-id="a313x.search_index.0.i1.78e23a816wcIjr"></path>
                  </svg>
                </div>
              </div>
              <div className={styles.alarmContent}>
                <div className={styles.alarmTitle}>{ realtimeMap.hj012.name }</div>
                <div><span className={styles.alarmCount}>{ realtimeMap.hj012.value }</span><span className={styles.alarmUnit}>{ realtimeMap.hj012.unit }</span></div>
              </div>
            </div>
            
            <div className={styles.alarmItem}>
              <div className={styles.alarmIcon}>
                <div className={styles.iconPlaceholder}>
                  <svg viewBox="0 0 1024 1024">
                    <path fill="#1393ff" d="M805.628916 285.362892C708.410602 189.008193 576.894458 150.453976 459.874699 172.722892A334.959036 334.959036 0 0 1 641.542169 111.036145c-121.769639-34.236145-265.253012 3.084337-368.45494 107.334939C187.466024 304.670843 147.616386 418.051084 155.265542 524.337349A330.702651 330.702651 0 0 1 111.036145 370.120482c-34.236145 121.769639 3.084337 265.253012 107.334939 368.45494 88.643855 87.841928 205.848675 127.62988 314.60241 117.204819A334.218795 334.218795 0 0 1 357.783133 912.963855c121.769639 34.236145 265.253012-3.084337 368.454939-107.334939 97.896867-98.698795 136.080964-233.05253 111.467952-351.614458A337.056386 337.056386 0 0 1 912.963855 653.879518c34.236145-121.831325-3.084337-265.253012-107.334939-368.516626zM512 758.746988a246.746988 246.746988 0 1 1 246.746988-246.746988 246.746988 246.746988 0 0 1-246.746988 246.746988z" p-id="6693" data-spm-anchor-id="a313x.search_index.0.i10.78e23a816wcIjr"></path>
                    <path fill="#0feae0" d="M324.225542 476.776867v28.499278l22.515663-21.528675V571.219277h24.304578V455.248193h-24.304578l-22.515663 21.528674zM434.398072 454.261205c-17.519036 0-33.927711 12.337349-33.927711 36.148434v45.648192c0 23.934458 16.408675 36.148434 33.927711 36.148434s33.866024-12.337349 33.866024-36.148434v-45.648192c0-23.934458-16.408675-36.148434-33.866024-36.148434zM444.144578 536.181205c0 8.142651-4.441446 11.905542-9.623132 11.905542s-9.623133-3.762892-9.623133-11.905542V490.409639c0-8.142651 4.441446-12.337349 9.623133-12.33735s9.623133 3.886265 9.623132 12.33735zM561.349398 489.977831a27.018795 27.018795 0 0 0-20.603374 8.512771 21.405301 21.405301 0 0 0-17.82747-8.512771A23.626024 23.626024 0 0 0 505.831325 497.441928v-6.538795h-21.898795v80.192771h22.268916V523.103614c0-9.253012 6.168675-11.041928 8.944578-11.041927S524.337349 513.850602 524.337349 523.103614v48.115663h22.268916v-48.115663c0-9.253012 6.168675-11.041928 9.006265-11.041927s8.944578 1.788916 8.944578 11.041927v48.115663h22.268916v-51.38506a31.830361 31.830361 0 0 0-8.019277-22.94747A23.811084 23.811084 0 0 0 561.349398 489.977831zM602.679518 494.049157h22.268916V571.219277H602.679518zM602.679518 464.007711h22.268916v18.691084H602.679518zM663.502651 497.441928v-6.538795H641.542169v80.192771h22.268915V523.103614c0-9.253012 6.168675-11.041928 8.944579-11.041927s8.944578 1.788916 8.944578 11.041927v48.115663h22.268916v-51.38506a31.213494 31.213494 0 0 0-6.908916-22.94747 21.343614 21.343614 0 0 0-16.408675-6.908916 23.440964 23.440964 0 0 0-17.148915 7.464097z" p-id="6694" data-spm-anchor-id="a313x.search_index.0.i9.78e23a816wcIjr"></path>
                  </svg>
                </div>
              </div>
              <div className={styles.alarmContent}>
                <div className={styles.alarmTitle}>{ realtimeMap.hj013.name }</div>
                <div><span className={styles.alarmCount}>{ realtimeMap.hj013.value }</span><span className={styles.alarmUnit}>{ realtimeMap.hj013.unit }</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={styles.ui}>
        <div className={styles.loading}>加载设备数据中...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.ui}>
        <div className={styles.error}>
          设备数据加载失败: {error.message}
        </div>
      </div>
    )
  }

  return (
    <div className={styles.ui}>
      <Header />

      <div className={styles.sectionMiddle}>
        <div className={styles.sectionMiddleLeft}>
          {photovoltaicChartConfig.left.map((chartConfig) => {
            const effectiveData = effectiveDataMap[chartConfig.field]
            if (!effectiveData) return null
            
            return (
              <div key={chartConfig.field} className={styles.sectionBlock}>
                <IotChart
                  config={chartConfig}
                  data={effectiveData}
                />
              </div>
            )
          })}
        </div>
        <div className={styles.sectionMiddleCenter}>
          <div>
            <div className={ styles.buttonBarLeft}>
              {/* <button>显示辐射值</button>
              <button>显示设备</button> */}
              <Popover 
                content={<span style={{ fontWeight: 'bolder', letterSpacing: '2px', color: '#0fab2f', textShadow: '0px 0px #13c69e'}}>无报警信息</span>}
                styles={{
                  body: {
                    backgroundColor: '#e5e7e9',
                    padding: '8px 12px',
                    borderRadius: '2px'
                  }
                }}
                overlayClassName="custom-popover"
                overlayStyle={{
                  backgroundColor: '#f5f5f5',
                  borderRadius: '2px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                  border: '1px solidrgb(164, 164, 164)'
                }}
              >
                <button>报警信息</button>
              </Popover>
            </div>
            <div className={ styles.buttonBarRight}>
              <button onClick={history.actions.open}>历史数据</button>
            </div>
          </div>
          <div className={styles.imageContainer}>
            <img src="/ui/center-bg.png" />
            <DataOverlay 
              realtimeMap={realtimeMap}
              dataPoints={centerImageDataPoints}
            />
          </div>
        </div>
        <div className={styles.sectionMiddleRight}>
          <div>
            <h4>云量图</h4>
            <div className={styles.videoContainer}>
              <video
                src="/ui/6月8日云量图.mp4"
                autoPlay
                loop
                muted
                playsInline
                style={{
                  borderRadius: '8px',
                  objectFit: 'cover'
                }}
              />
            </div>
          </div>
          {photovoltaicChartConfig.right.map((chartConfig) => {
            const effectiveData = effectiveDataMap[chartConfig.field]
            if (!effectiveData) return null
            
            return (
              <div key={chartConfig.field} className={styles.sectionBlock}>
                <IotChart
                  config={chartConfig}
                  data={effectiveData}
                />
              </div>
            )
          })}
        </div>
      </div>

      <div className={ styles.sectionBottom }>
        {realtimeGroups.map((group, index: number) => {
          // 为每个 SurroundFrame 分配不同的主题色
          const themes = ["blue", "cyan", "yellow", "orange", "green", "purple"] as const
          const theme = themes[index % themes.length]
          
          // 为每个组定义不同的 extra 内容
          const getExtraContent = (groupTitle: string, groupIndex: number) => {
            switch (groupTitle) {
              case '发电数据':
                return <PowerGenerationStatus deviceData={deviceData} deviceUpdateTime={deviceUpdateTime} statusUpdateTime={statusUpdateTime} />
              case '风速风向':
                return <StationDeviceInfo />
              case '天气信息':
                return <WeatherDisplay />
              case 'GPS信息':
                return <GPSAlarmInfo />
              default:
                return <div>设备状态</div>
            }
          }
          
          return (
            <SurroundFrame
              key={index}
              data={group.data}
              title={group.title}
              theme={theme}
            >
              {getExtraContent(group.title, index)}
            </SurroundFrame>
          )
        })}
      </div>

      <HistoryRecordsModal controller={history} />
    </div>
  )
}