import { useEffect, useMemo, useCallback } from 'react'
import dayjs from "dayjs";
import CanvasRoot from '@r3f/core/CanvasRoot'
import Experience from '@scenes/photovoltaic/Experience'
import { useIotDeviceManager } from '@shared/hooks/useIotDeviceManager'
import { useIotStatistics } from '@shared/hooks/useIotStatistics'
import Header from "./header"
import Chart from "./charts"
import styles from './style.module.scss'

export default function PhotovoltaicUI() {
  // 复用高层抽象管理设备状态、要素、实时数据
  const {
    deviceData,
    keyPoint,
    loading,
    error,
    isConnected,
    realtimeMap,
  } = useIotDeviceManager({
    autoConnect: true,
    onStatusChange: (status) => {
      console.log('Device status changed:', status)
    },
    onRealtimeData: (data) => {
      console.log('Realtime data updated:', data)
    },
    onError: (error) => {
      console.error('IoT device error:', error)
    }
  })
  console.log("deviceData", deviceData)

  // 稳定的时间戳，避免每次渲染都变化
  const timeParams = useMemo(() => ({
    startTimestamp: dayjs().subtract(1, 'day').format("YYYY-MM-DD HH:mm:ss"),
    endTimestamp: dayjs().format("YYYY-MM-DD HH:mm:ss")
  }), [])

  // 稳定的错误处理回调
  const handleError = useCallback((error: Error) => {
    console.error('IoT statistics error:', error)
  }, [])

  const res = useIotStatistics({
    ...timeParams,
    uid: String(deviceData?.uid),
    field: "1",
    order: "collectTime",
    onError: handleError
  })
  console.log("index-page",res)

  // 页面特定的样式处理
  useEffect(() => {
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [])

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
      <Header 
        deviceData={deviceData}
        isConnected={isConnected}
      />
      <div className={styles.sectionMiddle}>
        <div className={styles.sectionMiddleLeft}>
          <div className={styles.sectionBlock}>
            <Chart 
              title="发电功率"
              realtimeData={realtimeMap}
              keyPoint={keyPoint}
            />
          </div>
          <div className={styles.sectionBlock}>
            <Chart 
              title="系统效率"
              realtimeData={realtimeMap}
              keyPoint={keyPoint}
            />
          </div>
          <div className={styles.sectionBlock}>
            <Chart 
              title="环境监测"
              realtimeData={realtimeMap}
              keyPoint={keyPoint}
            />
          </div>
        </div>
        <div className={styles.sectionMiddleCenter}>
          <div>
            <div className={styles.buttonBarLeft}>
              <button>显示辐射值</button>
              <button>显示设备</button>
            </div>
            <div className={styles.buttonBarRight}>
              <button>报警信息</button>
              <button>历史数据</button>
            </div>
          </div>
          <img src="/ui/center-bg.png" />
          {/* 3D 场景可以根据实时数据动态更新 */}
          {/* <div style={{ width: "100%", height: "100%" }}>
            <CanvasRoot
              orthographic={false}
              camera={{ fov: 76, near: 0.1, far: 100, position: [0, 0, 4] }}
            >
              <Experience realtimeData={realtimeMap} />
            </CanvasRoot>
          </div> */}
        </div>
        <div className={styles.sectionMiddleRight}>
          <div className={styles.sectionBlock}>
            <Chart 
              title="温度趋势"
              realtimeData={realtimeMap}
              keyPoint={keyPoint}
            />
          </div>
          <div className={styles.sectionBlock}>
            <Chart 
              title="湿度监测"
              realtimeData={realtimeMap}
              keyPoint={keyPoint}
            />
          </div>
          <div className={styles.sectionBlock}>
            <Chart 
              title="设备状态"
              realtimeData={realtimeMap}
              keyPoint={keyPoint}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
// 18306061651