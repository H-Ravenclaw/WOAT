/**
 * API服务统一导出
 */

// 基础API客户端
export { apiClient, BaseApi } from './baseApi'

// 业务API服务
export { systemApi, SystemApi } from './systemApi'
export { iotApi, IotApi } from './iotApi'  
export { authApi, AuthApi } from './authApi'
export { videoApi, VideoApi } from './videoApi'

// 类型导出
export type { User, Role, Organization, SystemConfig } from './systemApi'
export type { Device, Product, Protocol, Gateway, RealtimeData } from './iotApi'
export type { Camera, VideoStream, PlaybackRecord, PTZCommand } from './videoApi'
export type { LoginRequest, LoginResponse, MenuItem } from './authApi'
