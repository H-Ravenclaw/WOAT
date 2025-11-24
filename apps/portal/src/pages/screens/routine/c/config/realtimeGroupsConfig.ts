export interface RealtimeGroupConfig {
  title: string
  fields: string[]
}

export const realtimeGroupsConfig: RealtimeGroupConfig[] = [
  {
    title: '发电数据',
    fields: [ 'zy001', 'zy002', 'zy008' ]
  },
  {
    title: '风速风向', 
    fields: [ 'zy004', 'zy005', 'zy003' ]
  },
  {
    title: 'GPS信息',
    fields: [ 'zy011', 'zy007', 'zy006' ]
  },
  {
    title: '天气信息',
    fields: [ 'zy009', 'zy010' ]
  }
]