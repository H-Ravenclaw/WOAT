export interface DataPoint {
  id: string
  field: string
  x: number // 百分比位置 0-100
  y: number // 百分比位置 0-100
  label?: string
  theme?: 'blue' | 'cyan' | 'orange' | 'yellow' | 'green' | 'purple'
}

// 中间图片上的数据点配置
// 请根据控制台输出的实际字段名更新 field 值
export const centerImageDataPoints: DataPoint[] = [
  {
    id: 'data-point-1',
    field: 'hj007', // 替换为实际字段名
    x: 24.3,
    y: 20,
    label: '水平散辐射',
    theme: 'blue'
  },
  {
    id: 'data-point-2',
    field: 'hj006', // 替换为实际字段名
    x: 50.5,
    y: 20,
    label: '倾斜总辐射',
    theme: 'cyan'
  },
  {
    id: 'data-point-3',
    field: 'hj008', // 替换为实际字段名
    x: 76.5,
    y: 20,
    label: '水平直辐射',
    theme: 'green'
  },
  {
    id: 'data-point-4',
    field: 'hj009', // 替换为实际字段名
    x: 50.5,
    y: 61,
    label: '水平总辐射',
    theme: 'yellow'
  },
]

// 可以根据实际的图片内容和设备位置调整坐标
// x, y 坐标是相对于图片容器的百分比位置
