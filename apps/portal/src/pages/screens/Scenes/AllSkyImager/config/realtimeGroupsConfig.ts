export interface RealtimeGroupConfig {
  title: string
  fields: string[]
}

export const realtimeGroupsConfig: RealtimeGroupConfig[] = [
  {
    title: '云量数据',
    fields: [ 'thinCloudCover', 'thickCloudCover' ]
  },
  {
    title: 'GPS信息',
    fields: [ 'totalCloudCover', 'illuminance' ]
  },
  {
    title: '太阳信息',
    fields: [ 'azimuth', 'altitudeAngle' ]
  },
  {
    title: '环境数据',
    fields: [ 'sunriseTime', 'sunsetTime' ]
  }
]