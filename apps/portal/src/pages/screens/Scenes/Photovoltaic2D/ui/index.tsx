import { useState, useCallback, useMemo } from 'react'
import { ScreenLayout, useHistoryRecordsController } from '@woat/shared'
import type { ExtraContentRenderer } from '@woat/shared'
import { photovoltaicChartConfig } from '../config/chartConfig'
import { photovoltaicFormatConfig } from '../config/formatConfig'
import { realtimeGroupsConfig } from '../config/realtimeGroupsConfig'
import { centerImageDataPoints } from '../config/dataPointsConfig'
import Header from './header'
// 复用 Routine/b 的组件
import {
  PowerGenerationStatus,
  WeatherDisplay,
} from '../../../Routine/b/components'
import { StationDeviceInfo, GPSAlarmInfo } from "../components"
import HistoryRecordsModal from '../../../../../components/HistoryRecordsModal'
import { Popover } from 'antd'
import styles from './style.module.scss'

export default function PhotovoltaicUI() {
  // 用于存储从 ScreenLayout 获取的设备数据
  const [deviceInfo, setDeviceInfo] = useState<{ uid?: string; keyPoint?: string }>({})

  // 历史记录控制器
  const history = useHistoryRecordsController({
    uid: deviceInfo.uid,
    keyPoint: deviceInfo.keyPoint,
    defaultRangeHours: 24,
  })

  // 渲染底部卡片额外内容 - 使用 useCallback 避免每次渲染都创建新函数
  const renderExtraContent: ExtraContentRenderer = useCallback((groupTitle, groupIndex, context) => {
    const { deviceData, realtimeMap, deviceUpdateTime, statusUpdateTime } = context
    
    switch (groupTitle) {
      case '发电数据':
        return (
          <PowerGenerationStatus
            deviceData={deviceData}
            deviceUpdateTime={deviceUpdateTime}
            statusUpdateTime={statusUpdateTime}
          />
        )
      case '场站信息':
        return <StationDeviceInfo realtimeMap={realtimeMap} />
      case 'GPS报警信息':
        return <GPSAlarmInfo realtimeMap={realtimeMap} />
      case '天气信息':
        return <WeatherDisplay />
      default:
        return <div>设备状态</div>
    }
  }, [])

  return (
    <>
      <ScreenLayout
        title="光伏智慧气象可视化大屏"
        formatConfig={photovoltaicFormatConfig}
        chartConfig={photovoltaicChartConfig}
        realtimeGroupsConfig={realtimeGroupsConfig}
        dataPointsConfig={centerImageDataPoints}
        headerContent={<Header />}
        onDeviceDataReady={useCallback((data, keyPoint) => {
          setDeviceInfo({
            uid: data?.uid,
            keyPoint: keyPoint
          })
        }, [])}
        centerContent={useMemo(() => (
          <div>
            <div className={styles.buttonBar}>
              <div className={styles.buttonBarLeft}>
                <Popover 
                  content={
                    <span style={{ 
                      fontWeight: 'bolder', 
                      letterSpacing: '2px', 
                      color: '#0fab2f', 
                      textShadow: '0px 0px #13c69e'
                    }}>
                      无报警信息
                    </span>
                  }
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
                    border: '1px solid rgb(164, 164, 164)'
                  }}
                >
                  <button>报警信息</button>
                </Popover>
              </div>
              <div className={styles.buttonBarRight}>
                <button onClick={history.actions.open}>
                  历史数据
                </button>
              </div>
            </div>
            <div className={styles.imageContainer}>
              <img
                src={`${import.meta.env.BASE_URL}ui/center-bg.png`}
                alt="设备图"
                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
              />
            </div>
          </div>
        ), [history.actions.open])}
        renderExtraContent={renderExtraContent}
        showHistoryButton={true}
      />
      
      <HistoryRecordsModal controller={history} />
    </>
  )
}
