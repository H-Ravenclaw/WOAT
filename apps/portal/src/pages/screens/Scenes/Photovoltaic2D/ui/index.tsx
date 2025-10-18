import { ScreenLayout } from '@woat/shared'
import type { ExtraContentRenderer } from '@woat/shared'
import { photovoltaicChartConfig } from '../config/chartConfig'
import { photovoltaicFormatConfig } from '../config/formatConfig'
import { realtimeGroupsConfig } from '../config/realtimeGroupsConfig'
import { centerImageDataPoints } from '../config/dataPointsConfig'
import Header from './header'
// 复用 Routine/b 的组件
import {
  PowerGenerationStatus,
  GPSAlarmInfo,
  WeatherDisplay,
  StationDeviceInfo
} from '../../../Routine/b/components'

export default function PhotovoltaicUI() {
  // 渲染底部卡片额外内容
  const renderExtraContent: ExtraContentRenderer = (groupTitle, groupIndex, context) => {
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
  }

  return (
    <ScreenLayout
      title="光伏智慧气象可视化大屏"
      formatConfig={photovoltaicFormatConfig}
      chartConfig={photovoltaicChartConfig}
      realtimeGroupsConfig={realtimeGroupsConfig}
      dataPointsConfig={centerImageDataPoints}
      headerContent={<Header />}
      centerContent={
        <img
          src="/ui/center-bg.png"
          alt="设备图"
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
        />
      }
      renderExtraContent={renderExtraContent}
      showHistoryButton={true}
    />
  )
}
