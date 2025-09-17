export interface RealtimeGroupConfig {
  title: string
  fields: string[]
}

export const realtimeGroupsConfig: RealtimeGroupConfig[] = [
  {
    title: '发电数据',
    fields: ['hj001', 'hj002', 'hj003', 'hj004']
  },
  {
    title: '风速风向', 
    fields: ['hj005', 'hj014']
  },
  {
    title: 'GPS信息',
    fields: ['hj016', 'hj017']
  },
  {
    title: '天气信息',
    fields: ['hj018', 'hj015']
  }
]