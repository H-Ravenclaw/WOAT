/**
 * 视频监控相关API
 */

import { apiClient } from '../client'
import type { PaginatedData, SearchParams } from '../../../types'

// ========================================
// 视频设备管理
// ========================================

export const videoDeviceApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/gbs/device/view', { params }),
  detail: (id: string | number) => apiClient.get<any>(`/gbs/device/detail/${id}`),
  create: (data: any) => apiClient.post<any>('/gbs/device/add', data),
  update: (data: any) => apiClient.post<any>('/gbs/device/edit', data),
  delete: (id: string | number) => apiClient.post<void>('/gbs/device/del', { id }),
  
  // 设备操作
  connect: (id: string | number) => apiClient.post<void>('/gbs/device/connect', { id }),
  disconnect: (id: string | number) => apiClient.post<void>('/gbs/device/disconnect', { id }),
  refresh: (id: string | number) => apiClient.post<void>('/gbs/device/refresh', { id }),
  getStatus: (id: string | number) => apiClient.get<any>(`/gbs/device/status/${id}`)
}

// ========================================
// 视频通道管理
// ========================================

export const channelApi = {
  list: (deviceId: string | number, params?: SearchParams) => 
    apiClient.get<PaginatedData<any>>(`/gbs/deviceChannel/view/${deviceId}`, { params }),
  detail: (id: string | number) => apiClient.get<any>(`/gbs/deviceChannel/detail/${id}`),
  update: (data: any) => apiClient.post<any>('/gbs/deviceChannel/edit', data),
  
  // 播放控制
  play: (channelId: string | number) => 
    apiClient.post<{ url: string }>('/gbs/deviceChannel/play', { channelId }),
  stop: (channelId: string | number) => 
    apiClient.post<void>('/gbs/deviceChannel/stop', { channelId }),
  
  // PTZ控制
  ptzControl: (channelId: string | number, command: string, params?: any) => 
    apiClient.post<void>('/gbs/deviceChannel/ptz', { channelId, command, ...params }),
  
  // 预置位
  getPresets: (channelId: string | number) => 
    apiClient.get<any[]>(`/gbs/deviceChannel/presets/${channelId}`),
  gotoPreset: (channelId: string | number, presetId: number) => 
    apiClient.post<void>('/gbs/deviceChannel/preset/goto', { channelId, presetId }),
  setPreset: (channelId: string | number, presetId: number, name: string) => 
    apiClient.post<void>('/gbs/deviceChannel/preset/set', { channelId, presetId, name }),
  deletePreset: (channelId: string | number, presetId: number) => 
    apiClient.post<void>('/gbs/deviceChannel/preset/del', { channelId, presetId })
}

// ========================================
// 录像管理
// ========================================

export const recordApi = {
  // 录像查询
  list: (params: {
    channelId: string | number
    startTime: string
    endTime: string
  }) => apiClient.get<any[]>('/gbs/history/query', { params }),
  
  // 录像播放
  play: (recordId: string | number) => 
    apiClient.post<{ url: string }>('/gbs/history/play', { recordId }),
  
  // 录像下载
  download: (recordId: string | number) => 
    apiClient.download(`/gbs/history/download/${recordId}`, 'record.mp4'),
  
  // 手动录像
  startRecord: (channelId: string | number) => 
    apiClient.post<void>('/gbs/history/record/start', { channelId }),
  stopRecord: (channelId: string | number) => 
    apiClient.post<void>('/gbs/history/record/stop', { channelId })
}

// ========================================
// 视频告警
// ========================================

export const videoAlarmApi = {
  list: (params?: SearchParams) => apiClient.get<PaginatedData<any>>('/gbs/deviceAlarm/view', { params }),
  detail: (id: string | number) => apiClient.get<any>(`/gbs/deviceAlarm/detail/${id}`),
  confirm: (id: string | number) => apiClient.post<void>('/gbs/deviceAlarm/confirm', { id }),
  batchConfirm: (ids: (string | number)[]) => apiClient.post<void>('/gbs/deviceAlarm/batchConfirm', { ids }),
  
  // 告警配置
  getConfig: (deviceId: string | number) => apiClient.get<any>(`/gbs/deviceAlarm/config/${deviceId}`),
  updateConfig: (deviceId: string | number, config: any) => 
    apiClient.post<void>('/gbs/deviceAlarm/config', { deviceId, ...config })
}

// ========================================
// 视频流管理
// ========================================

export const streamApi = {
  // 获取播放地址
  getPlayUrl: (channelId: string | number, type: 'flv' | 'hls' | 'rtmp' | 'rtc' = 'flv') => 
    apiClient.get<{ url: string }>('/gbs/stream/play', { params: { channelId, type } }),
  
  // 流信息
  getInfo: (streamId: string) => apiClient.get<any>(`/gbs/stream/info/${streamId}`),
  
  // 截图
  snapshot: (channelId: string | number) => 
    apiClient.post<{ url: string }>('/gbs/stream/snapshot', { channelId }),
  
  // 流统计
  statistics: () => apiClient.get<any>('/gbs/stream/statistics')
}
