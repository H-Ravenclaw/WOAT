export interface RealtimeGroupConfig {
  title: string
  fields: string[]
}

export const realtimeGroupsConfig: RealtimeGroupConfig[] = [
  {
    title: '发电数据',
    fields: ['bs001', 'bs002', 'bs006', 'bs007']
  },
  {
    title: '场站信息', 
    fields: ['bs010', 'bs011', 'bs012']
  },
  {
    title: 'GPS报警信息',
    fields: ['bs004', 'bs005', 'bs003']
  },
  {
    title: '天气信息',
    fields: ['bs008', 'bs009']
  }
]