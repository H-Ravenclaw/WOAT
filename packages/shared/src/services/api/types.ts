/**
 * API 类型定义（用于 API 模块）
 * 重新导出类型，避免循环依赖
 */

export type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
  SearchParams
} from '../../types'

// 导入 ApiPaginatedResponse 的类型
import type { ApiResponse, PaginatedData } from '../../types'

// 为了兼容性，导出别名
export type ApiPaginatedResponse<T = any> = ApiResponse<PaginatedData<T>>
export type PaginatedResponse<T = any> = ApiPaginatedResponse<T>

