import { useEffect, useState } from 'react'
import type { DeviceData } from '@shared'
import styles from './styles.module.scss'

interface PowerGenerationStatusProps {
  deviceData: DeviceData | null
  deviceUpdateTime: Date | null
  statusUpdateTime: Date | null
}

/**
 * 发电数据 - 设备状态组件
 */
export function PowerGenerationStatus({ 
  deviceData, 
  deviceUpdateTime, 
  statusUpdateTime 
}: PowerGenerationStatusProps) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [displayUpdateTime, setDisplayUpdateTime] = useState<Date | null>(deviceUpdateTime)
  
  // 每秒更新当前时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    
    return () => clearInterval(timer)
  }, [])
  
  // WebSocket 数据更新时，更新展示的更新时间
  useEffect(() => {
    if (deviceUpdateTime) {
      setDisplayUpdateTime(deviceUpdateTime)
    }
  }, [deviceUpdateTime])
  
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
      <div className={styles.extraHead}>
        <svg viewBox="0 0 1024 1024" version="1.1">
          <path d="M802.133333 674.133333v-89.6a42.666667 42.666667 0 0 0-42.666666-42.666666H285.866667a102.4 102.4 0 0 1-102.4-102.4V349.866667a102.4 102.4 0 0 1 102.4-102.4h204.8v59.733333H285.866667a42.666667 42.666667 0 0 0-42.666667 42.666667v89.6a42.666667 42.666667 0 0 0 42.666667 42.666666h473.6a102.4 102.4 0 0 1 102.4 102.4v89.6a102.4 102.4 0 0 1-102.4 102.4H554.666667v-59.733333h204.8a42.666667 42.666667 0 0 0 42.666666-42.666667z" fill="#00FFFF"></path>
          <path d="M823.466667 366.933333V426.666667h-281.6V366.933333h281.6z m12.8-12.8V200.533333a12.8 12.8 0 0 0-12.8-12.8h-281.6a12.8 12.8 0 0 0-12.8 12.8v153.6a12.8 12.8 0 0 0 12.8 12.8V426.666667l-7.424-0.384A72.533333 72.533333 0 0 1 469.333333 354.133333V200.533333a72.533333 72.533333 0 0 1 65.109334-72.149333L541.866667 128h281.6A72.533333 72.533333 0 0 1 896 200.533333v153.6a72.533333 72.533333 0 0 1-72.533333 72.533334V366.933333a12.8 12.8 0 0 0 12.8-12.8zM482.133333 836.266667V896H200.533333v-59.733333h281.6z m12.8-12.8v-153.6a12.8 12.8 0 0 0-12.8-12.8H200.533333a12.8 12.8 0 0 0-12.8 12.8v153.6a12.8 12.8 0 0 0 12.8 12.8V896l-7.424-0.384A72.533333 72.533333 0 0 1 128 823.466667v-153.6a72.533333 72.533333 0 0 1 65.109333-72.149334L200.533333 597.333333h281.6a72.533333 72.533333 0 0 1 72.533334 72.533334v153.6a72.533333 72.533333 0 0 1-72.533334 72.533333v-59.733333a12.8 12.8 0 0 0 12.8-12.8z" fill="#005FFF"></path>
        </svg>
        <span className={styles.extraHeadTitle}>设备状态</span>
      </div>
      
      <div className={styles.deviceStatus}>
        <div>
          <div className={styles.deviceName}>{deviceName}</div>
          <div className={styles.statusIndicator}>
            <div className={`${styles.statusDot} ${isOnline ? styles.online : styles.offline}`}></div>
            <span style={{ color: isOnline ? '#00ff88' : '#ff6666' }}>
              {isOnline ? '设备在线' : '设备离线'}
            </span>
          </div>
        </div>
        <div className={styles.deviceCount}>共 1 台</div>
      </div>
      
      <div className={styles.timeInfo}>
        <div className={styles.timeItem}>
          <span className={styles.timeLabel}>更新时间:</span>
          <span className={styles.timeValue}>{displayUpdateTime ? formatTime(displayUpdateTime) : '--'}</span>
        </div>
        <div className={styles.timeItem}>
          <span className={styles.timeLabel}>当前时间:</span>
          <span className={styles.timeValue}>{formatTime(currentTime)}</span>
        </div>
      </div>
    </div>
  )
}

export default PowerGenerationStatus
