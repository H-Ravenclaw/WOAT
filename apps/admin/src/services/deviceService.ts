import { Device, PaginatedResponse } from '@/core/types'
import httpClient from '@shared/core/http'

interface DeviceListParams {
  page?: number
  pageSize?: number
  name?: string
  type?: string
  status?: string
}

interface CreateDeviceData {
  name: string
  type: string
  location?: string
  description?: string
  metadata?: Record<string, any>
}

interface UpdateDeviceData extends Partial<CreateDeviceData> {
  id: string
}

export const deviceService = {
  // Get device list with pagination and filters
  async getDevices(params: DeviceListParams = {}) {
    return httpClient.get<PaginatedResponse<Device>>('/devices', { params })
  },

  // Get device by ID
  async getDevice(id: string) {
    return httpClient.get<Device>(`/devices/${id}`)
  },

  // Create new device
  async createDevice(data: CreateDeviceData) {
    return httpClient.post<Device>('/devices', data)
  },

  // Update device
  async updateDevice(data: UpdateDeviceData) {
    const { id, ...updateData } = data
    return httpClient.put<Device>(`/devices/${id}`, updateData)
  },

  // Delete device
  async deleteDevice(id: string) {
    return httpClient.delete(`/devices/${id}`)
  },

  // Batch delete devices
  async batchDeleteDevices(ids: string[]) {
    return httpClient.post('/devices/batch-delete', { ids })
  },

  // Get device status statistics
  async getDeviceStats() {
    return httpClient.get<{
      total: number
      online: number
      offline: number
      error: number
      maintenance: number
    }>('/devices/stats')
  },

  // Get device real-time data
  async getDeviceData(deviceId: string, timeRange?: { start: Date; end: Date }) {
    const params = timeRange
      ? {
          start: timeRange.start.toISOString(),
          end: timeRange.end.toISOString(),
        }
      : undefined
    return httpClient.get(`/devices/${deviceId}/data`, params ? { params } : undefined)
  },

  // Send command to device
  async sendCommand(deviceId: string, command: string, params?: Record<string, any>) {
    return httpClient.post(`/devices/${deviceId}/command`, { command, params })
  },
}
