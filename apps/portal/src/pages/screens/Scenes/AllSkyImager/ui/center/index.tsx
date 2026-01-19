import { useMemo, useState } from 'react'
import dayjs, { Dayjs } from 'dayjs'
import { iotService } from '@shared'
import { Carousel, DatePicker, message, Modal } from 'antd'
import Styles from './style.module.scss'

type DeviceAttr = import('@shared/services/api/modules/iot').DeviceAttr
type DeviceAttrWithTime = DeviceAttr & { collectTime?: string }

interface CenterProps {
  realtimeMap?: Record<string, DeviceAttr>
  onHistoryClick?: () => void
  imageUrls?: string[]
}

const getCollectTime = (attr?: DeviceAttr) => (attr as DeviceAttrWithTime | undefined)?.collectTime

export function Center ({ realtimeMap, onHistoryClick, imageUrls = [] }: CenterProps) {
  const [exportDate, setExportDate] = useState<Dayjs | null>(dayjs())
  const [exportModalVisible, setExportModalVisible] = useState(false)
  const [exporting, setExporting] = useState(false)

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
              <div className={Styles.carouselMetaLeft}>
                <div className={Styles.carouselTag}>最新影像</div>
                <span className={Styles.statusBadge}>
                  <span className={Styles.statusDot} />
                  {imageUrls.length > 0 ? '数据已更新' : '等待数据'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={Styles.historyButton}
                  onClick={onHistoryClick}
                >
                  历史数据
                </button>
                <button
                  type="button"
                  className={Styles.historyButton}
                  onClick={() => setExportModalVisible(true)}
                >
                  导出历史图片
                </button>
              </div>
            </div>
            {imageUrls.length > 0 ? (
              <Carousel
                dots={false}
                infinite={false}
                slidesToShow={Math.min(2, imageUrls.length)}
                slidesToScroll={Math.min(2, imageUrls.length)}
                key={imageUrls.join('|')}
              >
                {imageUrls.map((src, index) => (
                  <div className={Styles.slideItem} key={`${src || 'img'}-${index}`}>
                    <img className={Styles.fadeInImage} src={src} alt="全天空成像" />
                  </div>
                ))}
              </Carousel>
            ) : (
              <div className={Styles.slideItem}>
                <div className={Styles.imagePlaceholder}>暂无影像</div>
              </div>
            )}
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

      <Modal
        open={exportModalVisible}
        title="导出历史图片"
        onCancel={() => setExportModalVisible(false)}
        onOk={async () => {
          if (!exportDate) {
            message.warning('请选择导出日期')
            return
          }

          const todayEnd = dayjs().endOf('day')
          const monthAgoStart = dayjs().subtract(1, 'month').startOf('day')
          if (exportDate.isAfter(todayEnd, 'day') || exportDate.isBefore(monthAgoStart, 'day')) {
            message.warning('仅支持导出最近一个月内（含今天）的图片')
            return
          }

          try {
            setExporting(true)
            const today = exportDate.format('YYYY-MM-DD')
            await iotService.exportAllSkyImagerTodayImages({
              sn: 'Hy0251213130535',
              today,
            }, today)
            setExportModalVisible(false)
          } catch (e) {
            console.error('导出历史图片失败', e)
          } finally {
            setExporting(false)
          }
        }}
        confirmLoading={exporting}
        okText="导出"
        cancelText="取消"
        centered
        maskClosable={false}
      >
        <div style={{ marginTop: 8 }}>
          <DatePicker
            allowClear={false}
            value={exportDate}
            onChange={(d) => setExportDate(d)}
            disabledDate={(current) => {
              if (!current) return false
              const todayEnd = dayjs().endOf('day')
              const monthAgoStart = dayjs().subtract(1, 'month').startOf('day')
              return current.isAfter(todayEnd, 'day') || current.isBefore(monthAgoStart, 'day')
            }}
            style={{ width: '100%' }}
          />
          <div style={{ marginTop: 8, fontSize: 12 }}>
            仅支持选择最近一个月内（含今天）的日期
          </div>
        </div>
      </Modal>
    </div>
  )
}