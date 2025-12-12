import type { DeviceAttr } from '@shared'
import styles from './styles.module.scss'

interface StationDeviceInfoProps {
  realtimeMap: Record<string, DeviceAttr>
}

/**
 * 风速风向组件
 */
export function StationDeviceInfo({ realtimeMap }: StationDeviceInfoProps) {
  if (!realtimeMap) return null
  
  return (
    <div>
      <div className={styles.extraHead}>
        <svg viewBox="0 0 1024 1024">
          <path d="M0 0h1024v1024H0z" fill="#0FEAE0" opacity=".01"></path>
          <path d="M170.666667 170.666667h682.666666v682.666666H170.666667z" fill="#0FEAE0" opacity=".01"></path>
          <path d="M810.666667 266.666667a32 32 0 0 1 29.269333 45.013333L760.32 490.666667l79.616 178.986666a32 32 0 0 1-25.002667 44.714667l-4.266666 0.298667h-213.333334A74.666667 74.666667 0 0 1 522.666667 640V298.666667a32 32 0 0 1 32-32h256zM586.666667 640a10.666667 10.666667 0 0 0 8.192 10.368l2.474666 0.298667h164.096l-65.365333-146.986667a32 32 0 0 1-1.706667-20.906667l1.706667-5.12 65.28-146.986666H586.666667V640z" fill="#FFCE00"></path>
          <path d="M512 181.333333c41.216 0 74.666667 33.450667 74.666667 74.666667v341.333333a32 32 0 0 1-32 32H245.333333V810.666667a32 32 0 0 1-64 0V256c0-41.216 33.450667-74.666667 74.666667-74.666667h256z m-256 64a10.666667 10.666667 0 0 0-10.666667 10.666667v309.333333h277.333334V256a10.666667 10.666667 0 0 0-8.192-10.368L512 245.333333H256z" fill="#0FEAE0"></path>
        </svg>
        <span className={`${styles.extraHeadTitle} ${styles.stationInfoTitle}`}>场站信息</span>
      </div>
      
      <div className={styles.stationInfo}>
        <div className={ styles.staffInfo }>
          <div className={ styles.staffItem}>
            <div className={ styles.staffRole }>站长</div>
            <div className={ styles.staffName }>张工</div>
          </div>
          <div className={ styles.staffItem}>
            <div className={ styles.staffRole }>管理员</div>
            <div className={ styles.staffName }>李工</div>
          </div>
          <div className={ styles.staffItem}>
            <div className={ styles.staffRole }>检测长</div>
            <div className={ styles.staffName }>王工</div>
          </div>
        </div>

        {/* <div className={ styles.locationInfo }>
          <div className={ styles.locationItem }>
            <div className={ styles.locationLabel }>经度：</div>
            <div className={ styles.locationValue }>106°</div>
          </div>
          <div className={ styles.locationItem }>
            <div className={ styles.locationLabel }>纬度：</div>
            <div className={ styles.locationValue }>29°</div>
          </div>
        </div> */}

        <div className={ styles.contactInfo }>
          <div className={ styles.contactSection }>
            <div className={ styles.contactTitle }>
              <span>地址：</span>
              <span className={ styles.contactValue }>古雷港经济开发区腾龙路90号</span>
            </div>
            <div className={ styles.contactTitle }>
              <span>邮箱：</span>
              <span className={ styles.contactValue }>698274@163.com</span>
            </div>
            <div className={ styles.contactTitle }>
              <span>联系电话：</span>
              <span className={ styles.contactValue }>18888888888</span>
            </div>
          </div>
          <div className={ styles.contactSection }>
            <div className={ styles.contactTitle }>
              <span>监控系统：</span>
              <span className={ styles.contactValue }>智慧云联</span>
            </div>
            <div className={ styles.contactTitle }>
              <span>投运时间：</span>
              <span className={ styles.contactValue }>2025-12-15</span>
            </div>
            <div className={ styles.contactTitle }>
              <span>装机容量：</span>
              <span className={ styles.contactValue }>1台</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StationDeviceInfo
