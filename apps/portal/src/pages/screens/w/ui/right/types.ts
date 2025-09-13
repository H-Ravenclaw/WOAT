import { DeviceAttr } from "../types";

interface RecordsProps {
  deviceUid?: string;
  keyPoint?: string;
  deviceName?: string;
  showRecords: () => void;
}
interface RightProps {
  realtimeMap: Record<string, DeviceAttr>;
}
interface RecordItem {
  address: string;
  fieldName: string;
  value: string;
}
interface RecordEntry {
  collectTime: string;
  record: Array<RecordItem>;
}
interface RecordsResponse {
  records: Array<RecordEntry>;
  current: number;
  size: number;
  total: number;
  pages: number;
}
interface RequestRecordsParams {
  startTimestamp: string;
  endTimestamp: string;
  uid: string;
  current: number;
  size: number;
  order: string;
  keyPoint: string;
}

interface RequestSingleCurveData {
  (a: string, b: string): Promise<Array<RecordEntry>>;
}

export type {
  RecordsProps,
  RightProps,
  RecordItem,
  RecordEntry,
  RecordsResponse,
  RequestRecordsParams,
  RequestSingleCurveData,
};
