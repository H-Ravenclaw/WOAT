export interface RealtimeGroupConfig {
  title: string
  fields: string[]
}

export const realtimeGroupsConfig: RealtimeGroupConfig[] = [
  {
    title: '发电数据',
    fields: [ 'ys1', 'ys2' ]
  },
  {
    title: '风速风向', 
    fields: [ 'ys4', 'ys5' ]
  },
  {
    title: 'GPS信息',
    fields: [ 'ys3', ]
  },
  {
    title: '天气信息',
    fields: [ 'ys6' ]
  }
]