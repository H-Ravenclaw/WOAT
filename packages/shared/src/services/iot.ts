import httpClient from '../core/http'
import { parseDeviceNamesFromUrl } from '../utils/urlParams'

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

    // 从 URL 获取允许访问的设备名称列表
    const allowedDeviceNames = parseDeviceNamesFromUrl()

    const res = await httpClient.get<{ records: Array<ApiRecordItem> }>('/iot/device/view', { params: { size: 9999, current: 1 } })

    if (res && res.records && res.records.length > 0) {
      const records = res.records
      let targetDevice: ApiRecordItem | undefined

      if (allowedDeviceNames.length > 0) {
        // 有权限限制：必须是 Child 类型且名称在允许列表中
        targetDevice = records.find((item: ApiRecordItem) => item.deviceType === 'Child' && allowedDeviceNames.includes(item.name))

        if (!targetDevice) {
          // 检查是否有 Child 类型设备但不在允许列表中
          const hasChildDevices = records.some((item: ApiRecordItem) => item.deviceType === 'Child')
          if (hasChildDevices) {
            throw new Error(`无权限访问设备。允许访问的设备: ${allowedDeviceNames.join(', ')}`)
          } else {
            throw new Error('未找到子设备')
          }
        }
      } else {
        // 无权限限制：优先选择 Child 类型，没有则选择第一个
        targetDevice = records.find((item: ApiRecordItem) => item.deviceType === 'Child') || records[0]
      }

      if (targetDevice) {
        const { productName, name, uid, id, status } = targetDevice
        return { productName, name, uid, id, status }
      }
    }

    throw new Error('No suitable device found')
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

    // 处理不同的响应格式
    if (res) {
      // 格式1: { data: StatisticsData[] }
      if ('data' in res && Array.isArray(res.data)) {
        return res.data
      }
      // 格式2: 直接返回 StatisticsData[]
      if (Array.isArray(res)) {
        return res
      }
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

    // 兼容不同 httpClient 返回结构：可能是 Blob、本身就是响应体、或 { data: Blob | ArrayBuffer | string }
    const candidate: any = (res instanceof Blob) ? res : (res?.data ?? res)

    if (candidate instanceof Blob) {
      return candidate
    }

    // 部分实现可能返回 ArrayBuffer 或字符串，统一包装为 Blob
    try {
      if (candidate instanceof ArrayBuffer) {
        return new Blob([candidate], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      }
      if (typeof candidate === 'string') {
        return new Blob([candidate], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      }
      // 最后兜底：JSON 或其他对象，序列化成文本
      return new Blob([JSON.stringify(candidate)], { type: 'application/json' })
    } catch {
      // 兜底失败则返回一个空 Blob，避免 createObjectURL 报错
      return new Blob([], { type: 'application/octet-stream' })
    }
  }
}

export const iotService = new IotService()
export default iotService
