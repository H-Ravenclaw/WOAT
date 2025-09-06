// Re-export IoT service and types from shared package for backward compatibility
export {
  iotService as iotScreenService,
  iotService as default,
} from '@shared/services/iot'

export type {
  DeviceData,
  DeviceAttr,
  RecordItem,
  RecordEntry,
  RecordsResponse,
  RequestRecordsParams,
} from '@shared/services/iot'
