import { useMemo } from 'react'
import { PieChart } from '@shared/charts'

interface DeviceChartProps {
  data?: {
    total: number
    online: number
    offline: number
    error: number
    maintenance: number
  }
}

export function DeviceChart({ data }: DeviceChartProps) {
  const chartData = useMemo(() => {
    if (!data) return []

    return [{
      name: '设备状态',
      data: [
        { name: '在线', value: data.online },
        { name: '离线', value: data.offline },
        { name: '故障', value: data.error },
        { name: '维护中', value: data.maintenance }
      ]
    }]
  }, [data])

  if (!data) {
    return <div>暂无数据</div>
  }

  return (
    <PieChart
      data={chartData}
      theme="default"
      config={{
        radius: '50%',
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          data: ['在线', '离线', '故障', '维护中']
        }
      }}
      style={{ height: '100%', width: '100%' }}
    />
  )
}
