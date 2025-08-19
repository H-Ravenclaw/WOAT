// 系统常量定义（匹配原项目 CoreConsts）
export const APP_CONSTANTS = {
  // Token 相关
  ACCESS_TOKEN: 'access_token',
  SUCCESS_CODE: 200,
  
  // 分页相关
  PAGE_SIZE: 'size',
  PAGE_CURRENT: 'current',
  
  // 其他常量
  DEFAULT_PID: 'pid',
  CANCEL_RESP_RESOLVER: 'cancelRespResolver',
} as const;

// 导出类型
export type AppConstants = typeof APP_CONSTANTS;

export default APP_CONSTANTS;
