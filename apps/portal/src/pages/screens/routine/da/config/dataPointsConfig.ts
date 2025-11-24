import type { DataPoint } from '@shared'

// 中间图片上的数据点配置
// 请根据控制台输出的实际字段名更新 field 值
export const centerImageDataPoints: DataPoint[] = [
  {
    id: 'data-point-1',
    field: 'ys1', // 替换为实际字段名
    x: 24.7,
    y: 12,
    label: '环境温度',
    theme: 'blue'
  },
  {
    id: 'data-point-2',
    field: 'ys2', // 替换为实际字段名
    x: 51.3,
    y: 12,
    label: '环境湿度',
    theme: 'cyan'
  },
  {
    id: 'data-point-3',
    field: 'ys6', // 替换为实际字段名
    x: 78,
    y: 12,
    label: '日降雨量',
    theme: 'green'
  },
  {
    id: 'data-point-4',
    field: 'ys3', // 替换为实际字段名
    x: 51.4,
    y: 61,
    label: '气压',
    theme: 'yellow'
  },
]

// 可以根据实际的图片内容和设备位置调整坐标
// x, y 坐标是相对于图片容器的百分比位置
