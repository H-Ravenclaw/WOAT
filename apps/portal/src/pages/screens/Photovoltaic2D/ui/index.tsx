import { useEffect, useMemo, useState } from 'react'
import { useIotDeviceManager, useIotChartsData, useRealtimeCompareDataInjector, useHistoryRecordsController, useWeatherData } from '@shared/hooks'
import { IotChart } from '@shared/charts'
import { DeviceAttr, DeviceData } from '@shared/services/iot'
import Header from "./header"
import styles from './style.module.scss'
import { photovoltaicChartConfig } from '../config/chartConfig'
import { realtimeGroupsConfig, RealtimeGroupConfig } from '../config/realtimeGroupsConfig'
import HistoryRecordsModal from '../../../../components/HistoryRecordsModal'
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
    onStatusChange: (status) => {
      console.log('Device status changed:', status)
      // 记录 WebSocket type=2 状态更新时间
      setStatusUpdateTime(new Date())
    },
    onRealtimeData: (data) => {
      console.log('Realtime data updated:', data)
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
  // console.log("realtimeMap", realtimeMap)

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
            <span className={styles.timeLabel}>当前时间:</span>
            <span className={styles.timeValue}>{formatTime(currentTime)}</span>
          </div>
          <div className={styles.timeItem}>
            <span className={styles.timeLabel}>更新时间:</span>
            <span className={styles.timeValue}>{deviceUpdateTime ? formatTime(deviceUpdateTime) : '--'}</span>
          </div>
        </div>
      </div>
    )
  }

  // GPS 报警信息组件
  const GPSAlarmInfo = () => {
    return (
      <div>
        <div className={styles.extraHead}>
          <svg viewBox="0 0 1024 1024"><path d="M0 0h1024v1024H0z" fill="#D8D8D8" opacity=".01"></path><path d="M170.666667 170.666667h682.666666v682.666666H170.666667z" fill="#D8D8D8" opacity=".01" p-id="9270"></path><path d="M512 309.333333A245.333333 245.333333 0 0 1 757.333333 554.666667v114.474666a160 160 0 0 1 85.333334 141.525334 32 32 0 0 1-32 32H213.333333a32 32 0 0 1-32-32 160 160 0 0 1 85.333334-141.525334V554.666667A245.333333 245.333333 0 0 1 512 309.333333z m-170.666667 405.333334a96 96 0 0 0-88.448 58.624l-2.133333 5.376 522.410667-0.042667-2.048-5.333333a96.085333 96.085333 0 0 0-81.877334-58.453334L682.666667 714.666667H341.333333z m170.666667-341.333334A181.333333 181.333333 0 0 0 330.666667 554.666667v96h362.666666V554.666667a181.333333 181.333333 0 0 0-172.544-181.12L512 373.333333z" fill="#FFCE00" p-id="9271"></path><path d="M278.186667 278.186667a32 32 0 0 1 45.226666 0l30.208 30.165333a32.042667 32.042667 0 0 1-45.269333 45.269333l-30.165333-30.165333a32.042667 32.042667 0 0 1 0-45.269333z m422.4 0a32 32 0 0 1 45.226666 45.269333l-30.165333 30.165333a32 32 0 0 1-45.226667-45.269333l30.122667-30.165333zM512 181.333333a32 32 0 0 1 32 32v42.666667a32 32 0 0 1-64 0V213.333333a32 32 0 0 1 32-32z" fill="#D55413"></path></svg>
          <span className={`${styles.extraHeadTitle} ${styles.gpsAlarmInfoTitle}`}>GPS报警信息</span>
        </div>
        
        <div className={styles.gpsAlarmInfo}>
          <div className={styles.gpsStatus}>
            <div className={styles.gpsStatusItem}>
              <span className={styles.gpsLabel}>GPS状态</span>
              <span className={styles.gpsValue}>不在线</span>
            </div>
          </div>
          
          <div className={styles.alarmGrid}>
            <div className={styles.alarmItem}>
              <div className={styles.alarmIcon}>
                <div className={styles.iconPlaceholder}>📢</div>
              </div>
              <div className={styles.alarmContent}>
                <div className={styles.alarmTitle}>一般告警数 <span className={styles.alarmUnit}>(个)</span></div>
                <div className={styles.alarmCount}>0</div>
              </div>
            </div>
            
            <div className={styles.alarmItem}>
              <div className={styles.alarmIcon}>
                <div className={styles.iconPlaceholder}>🚨</div>
              </div>
              <div className={styles.alarmContent}>
                <div className={styles.alarmTitle}>严重告警数 <span className={styles.alarmUnit}>(个)</span></div>
                <div className={styles.alarmCount}>0</div>
              </div>
            </div>
            
            <div className={styles.alarmItem}>
              <div className={styles.alarmIcon}>
                <div className={styles.iconPlaceholder}>⚡</div>
              </div>
              <div className={styles.alarmContent}>
                <div className={styles.alarmTitle}>紧急告警数 <span className={styles.alarmUnit}>(个)</span></div>
                <div className={styles.alarmCount}>0</div>
              </div>
            </div>
            
            <div className={styles.alarmItem}>
              <div className={styles.alarmIcon}>
                <div className={styles.iconPlaceholder}>🛡️</div>
              </div>
              <div className={styles.alarmContent}>
                <div className={styles.alarmTitle}>总告警数 <span className={styles.alarmUnit}>(个)</span></div>
                <div className={styles.alarmCount}>0</div>
              </div>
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

  // 场站及设备信息组件
  const StationDeviceInfo = () => {
    return (
      <div>
        <div className={styles.extraHead}>
          <svg viewBox="0 0 1024 1024"><path d="M0 0h1024v1024H0z" fill="#0FEAE0" opacity=".01" p-id="9113"></path><path d="M170.666667 170.666667h682.666666v682.666666H170.666667z" fill="#0FEAE0" opacity=".01" p-id="9114"></path><path d="M810.666667 266.666667a32 32 0 0 1 29.269333 45.013333L760.32 490.666667l79.616 178.986666a32 32 0 0 1-25.002667 44.714667l-4.266666 0.298667h-213.333334A74.666667 74.666667 0 0 1 522.666667 640V298.666667a32 32 0 0 1 32-32h256zM586.666667 640a10.666667 10.666667 0 0 0 8.192 10.368l2.474666 0.298667h164.096l-65.365333-146.986667a32 32 0 0 1-1.706667-20.906667l1.706667-5.12 65.28-146.986666H586.666667V640z" fill="#FFCE00" p-id="9115"></path><path d="M512 181.333333c41.216 0 74.666667 33.450667 74.666667 74.666667v341.333333a32 32 0 0 1-32 32H245.333333V810.666667a32 32 0 0 1-64 0V256c0-41.216 33.450667-74.666667 74.666667-74.666667h256z m-256 64a10.666667 10.666667 0 0 0-10.666667 10.666667v309.333333h277.333334V256a10.666667 10.666667 0 0 0-8.192-10.368L512 245.333333H256z" fill="#0FEAE0" p-id="9116"></path></svg>
          <span className={`${styles.extraHeadTitle} ${styles.stationInfoTitle}`}>场站信息</span>
        </div>
        
        <div className={styles.stationInfo}>
          <div className={styles.staffInfo}>
            <div className={styles.staffItem}>
              <div className={styles.staffRole}>站长</div>
              <div className={styles.staffName}>张工</div>
            </div>
            <div className={styles.staffItem}>
              <div className={styles.staffRole}>管理员</div>
              <div className={styles.staffName}>李工</div>
            </div>
            <div className={styles.staffItem}>
              <div className={styles.staffRole}>检测员</div>
              <div className={styles.staffName}>王工</div>
            </div>
          </div>
          
          <div className={styles.locationInfo}>
            <div className={styles.locationItem}>
              <span className={styles.locationLabel}>经度:</span>
              <span className={styles.locationValue}>106°</span>
            </div>
            <div className={styles.locationItem}>
              <span className={styles.locationLabel}>纬度:</span>
              <span className={styles.locationValue}>29°</span>
            </div>
          </div>
          
          <div className={styles.contactInfo}>
            <div className={styles.contactSection}>
              <div className={styles.contactTitle}><span>地址:</span><span className={styles.contactValue}>重庆光伏</span></div>
              <div className={styles.contactTitle}><span>联系电话:</span><span className={styles.contactValue}>18888888888</span></div>
              <div className={styles.contactTitle}><span>投运时间:</span><span className={styles.contactValue}>2024-06-13 10:08:01</span></div>
            </div>
            <div className={styles.contactSection}>
              <div className={styles.contactTitle}><span>邮箱:</span><span className={styles.contactValue}>698274@163.com</span></div>
              <div className={styles.contactTitle}><span>监控系统:</span><span className={styles.contactValue}>智慧云联</span></div>
              <div className={styles.contactTitle}><span>装机容量:</span><span className={styles.contactValue}>1台</span></div>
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
              {/* <Popover 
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
              </Popover> */}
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
          const themes = ["blue", "cyan", "orange", "red", "green", "purple"] as const
          const theme = themes[index % themes.length]
          
          // 为每个组定义不同的 extra 内容
          const getExtraContent = (groupTitle: string, groupIndex: number) => {
            switch (groupTitle) {
              case '发电数据':
                return <PowerGenerationStatus deviceData={deviceData} deviceUpdateTime={deviceUpdateTime} statusUpdateTime={statusUpdateTime} />
              case '场站信息':
                return <StationDeviceInfo />
              case '天气信息':
                return <WeatherDisplay />
              case 'GPS报警信息':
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