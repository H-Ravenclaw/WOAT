import httpClient from '../core/http'

// Types
export interface DeviceData {
  productName?: string
  name: string
  uid: string
  id: string
  status: string
  attrs?: DeviceAttr[] // 添加可选的 attrs 属性
}

export interface DeviceAttr {
  field: string
  name?: string
  value?: string
  unit?: string
  [key: string]: any
}

export interface StatisticsData {
  unit: string
  fieldName: string
  address: string
  field: string
  time: string
  deviceName: string
  averValue: number
}

export interface RequestStatisticsParams {
  beginTime: string
  endTime: string
  uid: string
  field: string
  order: string
}

export interface StatisticsResponse {
  data: StatisticsData[]
}

export interface RecordItem {
  address: string
  fieldName: string
  value: string
}

export interface RecordEntry {
  collectTime: string
  record: Array<RecordItem>
}

export interface RecordsResponse {
  records: Array<RecordEntry>
  current: number
  size: number
  total: number
  pages: number
}

export interface RequestRecordsParams {
  startTimestamp: string
  endTimestamp: string
  uid: string
  current: number
  size: number
  order: string
  keyPoint: string
}

class IotService {
  /** 获取设备信息 */
  async getDeviceInfo(): Promise<DeviceData> {
    type ApiRecordItem = {
      deviceType: string
      productName?: string
      name: string
      uid: string
      id: string
      status: string
    }

    const res = await httpClient.get<{ records: Array<ApiRecordItem> }>('/iot/device/view')

    if (res && res.records && res.records.length > 0) {
      // 优先查找 Child 类型设备
      let targetDevice = res.records.find((item: ApiRecordItem) => item.deviceType === 'Child')
      
      // 如果没有 Child 类型，尝试其他类型或使用第一个设备
      if (!targetDevice) {
        // // 尝试常见的设备类型
        // const commonTypes = ['Device', 'Gateway', 'Sensor', 'Controller']
        // for (const type of commonTypes) {
        //   targetDevice = res.records.find((item: ApiRecordItem) => item.deviceType === type)
        //   if (targetDevice) break
        // }
        
        // // 如果仍然没有找到，使用第一个设备
        // if (!targetDevice) {
        //   targetDevice = res.records[0]
        //   console.warn('No specific device type found, using first device:', targetDevice)
        // }
        throw new Error("need to handle more kinds of device!!!")
      }
      
      if (targetDevice) {
        const { productName, name, uid, id, status } = targetDevice
        return { productName, name, uid, id, status }
      }
    }
    
    // 提供更详细的错误信息
    const deviceTypes = res?.records?.map(r => r.deviceType).join(', ') || 'none'
    throw new Error(`No suitable device found. Available device types: ${deviceTypes}`)
  }

  /** 获取设备面板详情 */
  async getPanelDetail(deviceId: string): Promise<Record<string, DeviceAttr>> {
    const res = await httpClient.get<{ attrs: Array<DeviceAttr> }>('/iot/panels/detail', {
      params: { deviceId },
    })

    if (res && res.attrs && res.attrs.length > 0) {
      const realtimeMap: Record<string, DeviceAttr> = {}
      res.attrs.forEach((item: DeviceAttr) => {
        realtimeMap[item.field] = item
      })
      return realtimeMap
    }
    throw new Error('No panel data found')
  }

  /** 获取模型关键点 */
  async getModelKeyPoint(uid: string): Promise<string> {
    const res = await httpClient.get<string>('/iot/modelApi/getSize', {
      params: { uid },
    })

    if (res) {
      return res
    }
    throw new Error('No key point data found')
  }

  /** 获取 24 小时趋势数据 */
  async statistics(params: RequestStatisticsParams): Promise<StatisticsData[]> {
    const res = await httpClient.get<StatisticsResponse>('/iot/collectData/statistics', {
      params,
    })
    
    if (res && res.data && Array.isArray(res.data)) {
      return res.data
    }
    
    if (Array.isArray(res)) {
      return res
    }
    
    throw new Error('No statistics data found')
  }

  /** 获取采集数据分页列表 */
  async getCollectDataPageList(params: RequestRecordsParams): Promise<RecordsResponse> {
    const res = await httpClient.get<RecordsResponse>('/iot/collectData/pageList', {
      params,
    })

    if (res) {
      return res
    }
    throw new Error('No records data found')
  }

  /** 导出采集数据 */
  async exportCollectData(
    params: Omit<RequestRecordsParams, 'current' | 'size'>
  ): Promise<Blob> {
    const res = await httpClient.get('/iot/collectData/export', {
      params,
      responseType: 'blob' as any,
    } as any)

    return res.data
  }
}

export const iotService = new IotService()
export default iotService
