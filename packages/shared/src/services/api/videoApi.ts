/**
 * GBS视频API服务  
 * 对应Demo项目的 /gbs/* 接口
 */

import { apiClient } from './baseApi'
import type { ApiResponse, PaginatedData, PaginationParams } from '../../types'

// ===================================
// 类型定义
// ===================================

export interface Camera {
  id: string
  name: string
  deviceId: string
  ip: string
  port: number
  username: string
  password: string
  status: 'online' | 'offline'
  location: string
  brand: string
  model?: string
  isLeaf?: boolean
  parentId?: string
  children?: Camera[]
}

export interface VideoStream {
  deviceId: string
  streamUrl: string
  protocol: 'rtmp' | 'rtsp' | 'hls' | 'webrtc'
  quality: 'high' | 'medium' | 'low'
}

export interface PlaybackRecord {
  id: string
  deviceId: string
  fileName: string
  startTime: string
  endTime: string
  duration: string
  fileSize: string
  type: 'scheduled' | 'alarm' | 'manual'
  downloadUrl?: string
}

export interface PTZCommand {
  deviceId: string
  action: 'up' | 'down' | 'left' | 'right' | 'zoomIn' | 'zoomOut' | 'stop'
  speed?: number
}

// ===================================
// GBS视频API类
// ===================================

export class VideoApi {

  // ===================================
  // 摄像头管理 (/gbs/device/*)
  // ===================================

  async getCameras(params?: PaginationParams & {
    name?: string
    ip?: string
    status?: string
    brand?: string
  }): Promise<ApiResponse<PaginatedData<Camera>>> {
    return await apiClient.get('/gbs/device/view', { params })
  }

  async getCameraTree(): Promise<ApiResponse<Camera[]>> {
    return await apiClient.get('/gbs/device/trees')
  }

  async getCameraChildren(deviceId: string): Promise<ApiResponse<Camera[]>> {
    return await apiClient.get(`/gbs/device/trees?deviceId=${deviceId}`)
  }

  async getCameraDetail(id: string): Promise<ApiResponse<Camera>> {
    return await apiClient.get(`/gbs/device/detail/${id}`)
  }

  async createCamera(data: Omit<Camera, 'id' | 'children'>): Promise<ApiResponse<Camera>> {
    return await apiClient.post('/gbs/device/add', data)
  }

  async updateCamera(id: string, data: Partial<Camera>): Promise<ApiResponse<Camera>> {
    return await apiClient.post('/gbs/device/edit', { ...data, id })
  }

  async deleteCamera(id: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/gbs/device/del', { id })
  }

  // ===================================
  // 实时视频 (/gbs/video/*)
  // ===================================

  async startLiveStream(deviceId: string): Promise<ApiResponse<VideoStream>> {
    return await apiClient.post('/gbs/video/start', { deviceId })
  }

  async stopLiveStream(deviceId: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/gbs/video/stop', { deviceId })
  }

  async getStreamUrl(deviceId: string, quality?: string): Promise<ApiResponse<{ url: string }>> {
    return await apiClient.get(`/gbs/video/stream/${deviceId}`, { 
      params: { quality } 
    })
  }

  // ===================================
  // 云台控制 (/gbs/ptz/*)
  // ===================================

  async ptzControl(command: PTZCommand): Promise<ApiResponse<void>> {
    return await apiClient.post('/gbs/ptz/control', command)
  }

  async ptzPreset(deviceId: string, presetId: number): Promise<ApiResponse<void>> {
    return await apiClient.post('/gbs/ptz/preset', { deviceId, presetId })
  }

  // ===================================
  // 录像回放 (/gbs/playback/*)
  // ===================================

  async getPlaybackRecords(params: {
    deviceId: string
    startTime: string
    endTime: string
    type?: string
  }): Promise<ApiResponse<PlaybackRecord[]>> {
    return await apiClient.get('/gbs/playback/records', { params })
  }

  async startPlayback(recordId: string): Promise<ApiResponse<{ url: string }>> {
    return await apiClient.post('/gbs/playback/start', { recordId })
  }

  async stopPlayback(recordId: string): Promise<ApiResponse<void>> {
    return await apiClient.post('/gbs/playback/stop', { recordId })
  }

  async downloadRecord(recordId: string): Promise<void> {
    return await apiClient.download(`/gbs/playback/download/${recordId}`)
  }
}

// ===================================
// 导出实例
// ===================================

export const videoApi = new VideoApi()
export default videoApi
