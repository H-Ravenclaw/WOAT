import { useMemo } from 'react'
import ReactECharts from 'echarts-for-react'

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
  const chartOptions = useMemo(() => {
    if (!data) return {}

    return {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        data: ['在线', '离线', '故障', '维护中'],
      },
      series: [
        {
          name: '设备状态',
          type: 'pie',
          radius: '50%',
          center: ['60%', '50%'],
          data: [
            { value: data.online, name: '在线', itemStyle: { color: '#52c41a' } },
            { value: data.offline, name: '离线', itemStyle: { color: '#d9d9d9' } },
            { value: data.error, name: '故障', itemStyle: { color: '#f5222d' } },
            { value: data.maintenance, name: '维护中', itemStyle: { color: '#faad14' } },
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    }
  }, [data])

  if (!data) {
    return <div>暂无数据</div>
  }

  return (
    <ReactECharts
      option={chartOptions}
      style={{ height: '100%', width: '100%' }}
      opts={{ renderer: 'canvas' }}
    />
  )
}
