import { useMemo } from 'react'
import { Carousel } from 'antd'
import Styles from './style.module.scss'

type DeviceAttr = import('@shared/services/api/modules/iot').DeviceAttr
type DeviceAttrWithTime = DeviceAttr & { collectTime?: string }

interface CenterProps {
  realtimeMap?: Record<string, DeviceAttr>
  onHistoryClick?: () => void
}

const imageBasePath = `${import.meta.env.BASE_URL}ui/AllSkyImager/`
const images = [
  's1.jpg', 's2.jpg', 's3.jpg', 's4.jpg', 's5.jpg', 's6.jpg', 's7.jpg', 's8.jpg', 's9.jpg', 's10.jpg', 's11.jpg', 's12.jpg', 's13.jpg', 's14.jpg', 's15.jpg', 's16.jpg', 's17.jpg', 's18.jpg', 's19.jpg', 's20.jpg',
  's1.jpg', 's2.jpg', 's3.jpg', 's4.jpg', 's5.jpg', 's6.jpg', 's7.jpg', 's8.jpg', 's9.jpg', 's10.jpg', 's11.jpg', 's12.jpg', 's13.jpg', 's14.jpg', 's15.jpg', 's16.jpg', 's17.jpg', 's18.jpg', 's19.jpg', 's20.jpg',
]
  .map((file) => `${imageBasePath}${file}`)

const getCollectTime = (attr?: DeviceAttr) => (attr as DeviceAttrWithTime | undefined)?.collectTime

export function Center ({ realtimeMap, onHistoryClick }: CenterProps) {
  const quickStats = useMemo(() => ([
    {
      label: realtimeMap?.a1?.name || '环境温度',
      value: realtimeMap?.a1?.value ?? '--',
      unit: realtimeMap?.a1?.unit ?? '℃'
    },
    {
      label: realtimeMap?.a2?.name || '环境湿度',
      value: realtimeMap?.a2?.value ?? '--',
      unit: realtimeMap?.a2?.unit ?? '%RH'
    },
    {
      label: realtimeMap?.a14?.name || '总云量',
      value: realtimeMap?.a14?.value ?? '--',
      unit: realtimeMap?.a14?.unit ?? '%'
    }
  ]), [realtimeMap?.a1, realtimeMap?.a2, realtimeMap?.a14])

  const badgeInfo = useMemo(() => ([
    {
      label: realtimeMap?.a5?.name || '日出',
      value: realtimeMap?.a5?.value ?? '--'
    },
    {
      label: realtimeMap?.a6?.name || '日落',
      value: realtimeMap?.a6?.value ?? '--'
    },
    {
      label: '数据时间',
      value: getCollectTime(realtimeMap?.a12) || getCollectTime(realtimeMap?.a1) || '--'
    }
  ]), [realtimeMap?.a5, realtimeMap?.a6, realtimeMap?.a12, realtimeMap?.a1])

  return (
    <div className={Styles.center}>
      <div className={Styles.centerInner}>
        {/* <div className={Styles.centerHeader}>
          <div>
            <p className={Styles.centerTitle}>全天空成像仪</p>
            <span className={Styles.centerSubtitle}>实时云量可视化中心</span>
          </div>
        </div> */}

        {/* <div className={Styles.quickStats}>
          {quickStats.map((stat) => (
            <div key={stat.label} className={Styles.statCard}>
              <span className={Styles.statLabel}>{stat.label}</span>
              <span className={Styles.statValue}>
                {stat.value}
                <small>{stat.unit}</small>
              </span>
            </div>
          ))}
        </div> */}

        <div className={Styles.carouselShell}>
          <div className={Styles.carouselGlow} />
          <div className={Styles.carouselFrame}>
            <div className={Styles.carouselMeta}>
              <div className={Styles.carouselTag}>最新影像</div>
              <span className={Styles.statusBadge}>
                <span className={Styles.statusDot} />
                {getCollectTime(realtimeMap?.a1) ? '数据已更新' : '等待数据'}
              </span>
            </div>
            <Carousel autoplay slidesToShow={2} slidesToScroll={2} dots={false} infinite>
              {images.map((src, index) => (
                <div className={Styles.slideItem} key={`${src}-${index}`}>
                  <img src={src} alt="全天空成像" />
                </div>
              ))}
            </Carousel>
          </div>
        </div>

        {/* <div className={Styles.badgeRow}>
          {badgeInfo.map((item) => (
            <div key={item.label} className={Styles.badge}>
              <span className={Styles.badgeLabel}>{item.label}</span>
              <span className={Styles.badgeValue}>{item.value}</span>
            </div>
          ))}
        </div> */}
      </div>
    </div>
  )
}