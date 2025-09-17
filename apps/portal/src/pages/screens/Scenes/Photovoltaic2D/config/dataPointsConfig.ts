export interface DataPoint {
  id: string
  field: string
  x: number // 百分比位置 0-100
  y: number // 百分比位置 0-100
  label?: string
  theme?: 'blue' | 'cyan' | 'orange' | 'red' | 'green' | 'purple'
}

// 中间图片上的数据点配置
// 请根据控制台输出的实际字段名更新 field 值
export const centerImageDataPoints: DataPoint[] = [
  {
    id: 'data-point-1',
    field: 'bs012', // 替换为实际字段名
    x: 24.3,
    y: 20,
    label: '紫外辐射',
    theme: 'blue'
  },
  {
    id: 'data-point-2',
    field: 'bs011', // 替换为实际字段名
    x: 50.5,
    y: 20,
    label: '日照时数',
    theme: 'cyan'
  },
  {
    id: 'data-point-3',
    field: 'bs003', // 替换为实际字段名
    x: 76.5,
    y: 20,
    label: '气压',
    theme: 'green'
  },
  {
    id: 'data-point-4',
    field: 'bs010', // 替换为实际字段名
    x: 50.5,
    y: 61,
    label: '总辐射',
    theme: 'orange'
  },
]

// 可以根据实际的图片内容和设备位置调整坐标
// x, y 坐标是相对于图片容器的百分比位置
