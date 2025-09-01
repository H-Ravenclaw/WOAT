import { httpClient } from '@shared/core/http'

// Types
export interface DeviceData {
  productName?: string
  name: string
  uid: string
  id: string
  status: string
}

export interface DeviceAttr {
  field: string
  name?: string
  value?: string
  unit?: string
  [key: string]: any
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

// Service class
class IotScreenService {
  /**
   * 获取设备信息
   */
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
    
    const data = res?.data ?? res
    if (data && data.records && data.records.length > 0) {
      const index = data.records.findIndex(
        (item: ApiRecordItem) => item.deviceType === 'Child'
      )
      if (index !== -1) {
        const { productName, name, uid, id, status } = data.records[index]
        return { productName, name, uid, id, status }
      }
    }
    throw new Error('No device data found')
  }

  /**
   * 获取设备面板详情
   */
  async getPanelDetail(deviceId: string): Promise<Record<string, DeviceAttr>> {
    const res = await httpClient.get<{ attrs: Array<DeviceAttr> }>('/iot/panels/detail', {
      params: { deviceId }
    })

    const data = res?.data ?? res
    if (data && data.attrs && data.attrs.length > 0) {
      const realtimeMap: Record<string, DeviceAttr> = {}
      data.attrs.forEach((item: DeviceAttr) => {
        realtimeMap[item.field] = item
      })
      return realtimeMap
    }
    throw new Error('No panel data found')
  }

  /**
   * 获取模型关键点
   */
  async getModelKeyPoint(uid: string): Promise<string> {
    const res = await httpClient.get<string>('/iot/modelApi/getSize', {
      params: { uid }
    })

    const data = res?.data ?? res
    if (data) {
      return data
    }
    throw new Error('No key point data found')
  }

  /**
   * 获取采集数据分页列表
   */
  async getCollectDataPageList(params: RequestRecordsParams): Promise<RecordsResponse> {
    const res = await httpClient.get<RecordsResponse>('/iot/collectData/pageList', {
      params
    })

    const data = res?.data ?? res
    if (data) {
      return data
    }
    throw new Error('No records data found')
  }

  /**
   * 导出采集数据
   */
  async exportCollectData(params: Omit<RequestRecordsParams, 'current' | 'size'>): Promise<Blob> {
    const res = await httpClient.get('/iot/collectData/export', {
      params,
      responseType: 'blob' as any
    } as any)

    return res.data
  }
}

export const iotScreenService = new IotScreenService()
export default iotScreenService
