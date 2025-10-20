import type { DeviceAttr } from '@woat/shared'
import styles from './styles.module.scss'

interface GPSAlarmInfoProps {
  realtimeMap: Record<string, DeviceAttr>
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

/**
 * GPS报警信息组件
 */
export function GPSAlarmInfo({ realtimeMap }: GPSAlarmInfoProps) {
  if (!realtimeMap) return null
  
  return (
    <div>
      <div className={styles.extraHead}>
        <svg viewBox="0 0 1024 1024">
          <path d="M0 0h1024v1024H0z" fill="#D8D8D8" opacity=".01"></path>
          <path d="M170.666667 170.666667h682.666666v682.666666H170.666667z" fill="#D8D8D8" opacity=".01"></path>
          <path d="M512 309.333333A245.333333 245.333333 0 0 1 757.333333 554.666667v114.474666a160 160 0 0 1 85.333334 141.525334 32 32 0 0 1-32 32H213.333333a32 32 0 0 1-32-32 160 160 0 0 1 85.333334-141.525334V554.666667A245.333333 245.333333 0 0 1 512 309.333333z m-170.666667 405.333334a96 96 0 0 0-88.448 58.624l-2.133333 5.376 522.410667-0.042667-2.048-5.333333a96.085333 96.085333 0 0 0-81.877334-58.453334L682.666667 714.666667H341.333333z m170.666667-341.333334A181.333333 181.333333 0 0 0 330.666667 554.666667v96h362.666666V554.666667a181.333333 181.333333 0 0 0-172.544-181.12L512 373.333333z" fill="#FFCE00"></path>
          <path d="M278.186667 278.186667a32 32 0 0 1 45.226666 0l30.208 30.165333a32.042667 32.042667 0 0 1-45.269333 45.269333l-30.165333-30.165333a32.042667 32.042667 0 0 1 0-45.269333z m422.4 0a32 32 0 0 1 45.226666 45.269333l-30.165333 30.165333a32 32 0 0 1-45.226667-45.269333l30.122667-30.165333zM512 181.333333a32 32 0 0 1 32 32v42.666667a32 32 0 0 1-64 0V213.333333a32 32 0 0 1 32-32z" fill="#D55413"></path>
        </svg>
        <span className={`${styles.extraHeadTitle} ${styles.gpsAlarmInfoTitle}`}>报警信息</span>
      </div>
      
      <div className={styles.gpsAlarmInfo}>
        <div className={styles.gpsStatus}>
          <div className={styles.gpsStatusItem}>
            <span className={styles.gpsLabel}>待处理报警：</span>
            <span className={styles.gpsValue}>暂无</span>
          </div>
        </div>

              <div className={styles.alarmGrid}>
          <div className={styles.alarmItem}>
            <div className={styles.alarmIcon}>
              <div className={styles.iconPlaceholder}>📢</div>
            </div>
            <div className={styles.alarmContent}>
              <div className={styles.alarmTitle}>
                一般告警数
                <span className={ styles.alarmUnit }>（个）</span>
              </div>
              <div>
                <span className={styles.alarmCount}>0</span>
              </div>
            </div>
          </div>
          
          <div className={styles.alarmItem}>
            <div className={styles.alarmIcon}>
              <div className={styles.iconPlaceholder}>🚨</div>
            </div>
            <div className={styles.alarmContent}>
              <div className={styles.alarmTitle}>
                严重告警数
                <span className={styles.alarmUnit}>（个）</span>
              </div>
              <div>
                <span className={styles.alarmCount}>0</span>
              </div>
            </div>
          </div>
          
          <div className={styles.alarmItem}>
            <div className={styles.alarmIcon}>
              <div className={styles.iconPlaceholder}>⚡</div>
            </div>
            <div className={styles.alarmContent}>
              <div className={styles.alarmTitle}>
                紧急告警数
                <span className={styles.alarmUnit}>（个）</span>
              </div>
              <div>
                <span className={styles.alarmCount}>0</span>
              </div>
            </div>
          </div>
          <div className={styles.alarmItem}>
            <div className={styles.alarmIcon}>
              <div className={styles.iconPlaceholder}>🛡️</div>
            </div>
            <div className={styles.alarmContent}>
              <div className={styles.alarmTitle}>
                总告警数
                <span className={styles.alarmUnit}>（个）</span>
              </div>
              <div>
                <span className={styles.alarmCount}>0</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default GPSAlarmInfo
