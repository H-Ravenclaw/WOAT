export interface RealtimeGroupConfig {
  title: string
  fields: string[]
}

export const realtimeGroupsConfig: RealtimeGroupConfig[] = [
  {
    title: '发电数据',
    fields: [ 'a1', 'a2' ]
  },
  {
    title: '云量', 
    fields: [ 'a3', 'a4' ]
  },
  {
    title: 'GPS信息',
    fields: [ 'a7', 'a8' ]
  },
  {
    title: '天气信息',
    fields: [ 'a5', 'a6' ]
  }
]