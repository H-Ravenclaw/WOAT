/**
 * 告警记录 API 服务
 */

import { apiClient } from '../client'
import type { ApiResponse, PaginatedData, PaginationParams } from '../../../types'

export interface AlarmRecord {
  id: string | number
  deviceName?: string
  warnConfigName?: string
  deviceSn?: string
  grade?: string
  gradeName?: string
  content?: string
  warnTime?: string
  createTime?: string
  productId?: string | number
  productName?: string
  deviceId?: string | number
  warnConfigId?: string | number
}

export interface AlarmRecordSearchParams extends PaginationParams {
  current?: number
  size?: number
  warnConfigName?: string
  deviceName?: string
  productId?: string | number
  grade?: string
}

export interface AlarmGrade {
  label: string
  value: string
}

/**
 * 告警记录 API
 */
export const alarmRecordApi = {
  /**
   * 分页查询告警记录列表
   */
  list: (params?: AlarmRecordSearchParams) => 
    apiClient.get<PaginatedData<AlarmRecord>>('/iot/warnRecord/view', { params }),

  /**
   * 删除告警记录
   */
  delete: (ids: (string | number)[]) => 
    apiClient.post<ApiResponse<any>>('/iot/warnRecord/del', ids),

  /**
   * 确认告警记录
   */
  confirm: (id: string | number) => 
    apiClient.post<ApiResponse<void>>('/iot/warnRecord/confirm', { id }),

  /**
   * 批量确认告警记录
   */
  batchConfirm: (ids: (string | number)[]) => 
    apiClient.post<ApiResponse<void>>('/iot/warnRecord/batchConfirm', { ids }),

  /**
   * 获取告警统计数据
   */
  statistics: (params: any) => 
    apiClient.get<ApiResponse<any>>('/iot/warnRecord/statistics', { params }),

  /**
   * 获取告警等级列表
   */
  getGrades: () => 
    apiClient.get<ApiResponse<AlarmGrade[]>>('/iot/warnConfig/grades')
}

