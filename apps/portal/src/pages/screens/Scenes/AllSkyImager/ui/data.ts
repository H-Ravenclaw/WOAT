import type { DeviceAttr, DeviceData } from '@shared/services/api/modules/iot'
import type { ProcessedChartData } from '@shared/hooks/useIotChartsData'
import type { SeriesData } from '@shared/charts/types'

type DeviceAttrWithMeta = DeviceAttr & {
  attrType?: string
  collectTime?: string
  status?: string
}

export const deviceData: DeviceData & { attrs: DeviceAttrWithMeta[] } = {
  account: "",
  address: "address",
  alias: null,
  attrs: [
    { field: "a1", name: "温度", unit: "℃", value: -10.9, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a2", name: "湿度", unit: "%RH", value: 35.9, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a3", name: "光照度", unit: "", value: 20, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a4", name: "光照度", unit: "", value: 10, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a5", name: "日出时间", unit: "", value: 6, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a6", name: "日落时间", unit: "", value: 18, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a7", name: "方位角", unit: "", value: 50, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a8", name: "高度角", unit: "", value: 80, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a9", name: "经度", unit: "°", value: "120.08", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a10", name: "纬度", unit: "°", value: "40.81", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a11", name: "海拔", unit: "m", value: "200.81", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a12", name: "薄云量", unit: "%", value: "50.4", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a13", name: "厚云量", unit: "%", value: "36.9", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a14", name: "总云量", unit: "%", value: "87.3", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
    { field: "a15", name: "云状", unit: "", value: "多云", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  ],
  config: { dataFormat: "ABCD", uid: "1961642198311227393" },
  connectType: "Server",
  createBy: 28,
  createDept: null,
  createTime: "2025-08-30 12:08:40",
  deviceGroupId: 28,
  deviceGroupName: "开鲁深能分组",
  deviceSn: "1",
  deviceType: "Child",
  deviceTypeName: "网关子设备",
  expirationTime: null,
  extend: "",
  gatewayId: 11,
  gatewayName: "ModbusRtuForDtu驱动实例",
  id: 1,
  ip: null,
  lat: "41.09654",
  lon: "121.126841",
  name: "A111380",
  parentDeviceSn: "A111380",
  password: null,
  pid: 148,
  port: null,
  productCode: "gf0003",
  productId: 83,
  productName: "开鲁深能28要素",
  productTypeId: null,
  productTypeName: null,
  protocol: null,
  protocolCode: null,
  protocolCodes: null,
  section: null,
  simCode: null,
  status: "online",
  switchTime: "2025-12-02 21:37:19",
  tenantId: "0228abccb9924cd7",
  uid: "1961642198311227393",
  updateBy: 1,
  updateTime: "2025-09-15 14:35:41",
  userName: "17767966583",
}

export const keyPoint = '15'

export const realtimeMap: Record<string, DeviceAttrWithMeta> = {
  a1: { field: "a1", name: "温度", unit: "℃", value: -10.3, attrType: "R", collectTime: "12-03 11:50:00", status: "Success" },
  a2: { field: "a2", name: "湿度", unit: "%RH", value: 35.9, attrType: "R", collectTime: "12-03 11:50:00", status: "Success" },
  a3: { field: "a3", name: "光照度", unit: "cd/m^2", value: 20, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a4: { field: "a4", name: "光照度", unit: "cd/m^2", value: 10, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a5: { field: "a5", name: "日出时间", unit: "", value: "6:00", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a6: { field: "a6", name: "日落时间", unit: "", value: "18:00", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a7: { field: "a7", name: "方位角", unit: "°", value: 50, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a8: { field: "a8", name: "高度角", unit: "°", value: 80, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a9: { field: "a9", name: "经度", unit: "°", value: 120.08, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a10: { field: "a10", name: "纬度", unit: "°", value: 40.81, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a11: { field: "a11", name: "海拔", unit: "m", value: 200.81, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a12: { field: "a12", name: "薄云量", unit: "%", value: 50.4, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a13: { field: "a13", name: "厚云量", unit: "%", value: 36.9, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a14: { field: "a14", name: "总云量", unit: "%", value: 87.3, status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
  a15: { field: "a15", name: "云状", unit: "", value: "多云", status: "Success", attrType: "R", collectTime: "12-03 11:20:00" },
}

const a3Statistics: SeriesData[] = [
  {
    data: [
      { name: '00:00:00', value: 15 },
      { name: '03:00:00', value: 18 },
      { name: '06:00:00', value: 22 },
      { name: '09:00:00', value: 28 },
      { name: '12:00:00', value: 35 },
    ],
    name: '光照度'
  }
]

const a4Statistics: SeriesData[] = [
  {
    data: [
      { name: '00:00:00', value: 8 },
      { name: '03:00:00', value: 9 },
      { name: '06:00:00', value: 10 },
      { name: '09:00:00', value: 12 },
      { name: '12:00:00', value: 14 },
    ],
    name: '光照度'
  }
]

const emptySeries: SeriesData = { name: '暂无数据', data: [] }

const baseChartsData: Record<string, ProcessedChartData> = {
  a1: {
    field: "a1", name: "环境温度", unit: "℃", currentValue: -10.3,
    statistics: [
      {
        data: [
          {name: '00:00:00', value: 1.0563333333333333},
          {name: '01:00:00', value: 0},
          {name: '02:00:00', value: 0},
          {name: '03:00:00', value: 0},
          {name: '04:00:00', value: 0},
          {name: '05:00:00', value: 0},
          {name: '06:00:00', value: 0},
          {name: '07:00:00', value: 0.019166666666666665},
          {name: '08:00:00', value: 0.24650000000000002},
          {name: '09:00:00', value: 0.735},
          {name: '10:00:00', value: 1.5901666666666667},
          {name: '11:00:00', value: 2.6518333333333333},
          {name: '12:00:00', value: 3.292},
        ],
        name: "温度"
      }
    ],
  },
  a2: {
    field: "a2", name: "湿度", unit: "%RH", currentValue: 35.3,
    statistics: [
      {
        data: [
          { name: '00:00:00', value: 48.03333333333333 },
          { name: '01:00:00', value: 49.800000000000004 },
          { name: '02:00:00', value: 50.86666666666667 },
          { name: '03:00:00', value: 51.18333333333334 },
          { name: '04:00:00', value: 51.199999999999996 },
          { name: '05:00:00', value: 52.80000000000001 },
          { name: '06:00:00', value: 53.150000000000006 },
          { name: '07:00:00', value: 53.76666666666667 },
          { name: '08:00:00', value: 48.099999999999994 },
          { name: '09:00:00', value: 42.21666666666667 },
          { name: '10:00:00', value: 38.23333333333334 },
          { name: '11:00:00', value: 35.93333333333334 },
          { name: '12:00:00', value: 35.4 },
        ],
        name: "湿度"
      }
    ],
  },
  a3: {
    field: 'a3',
    name: '光照度',
    unit: 'cd/m^2',
    currentValue: 20,
    statistics: a3Statistics
  },
  a4: {
    field: 'a4',
    name: '光照度对比',
    unit: 'cd/m^2',
    currentValue: 10,
    statistics: a4Statistics
  },
  mixed_a3_a4: {
    field: 'mixed_a3_a4',
    name: '光照度 vs 总云量',
    unit: '',
    currentValue: 0,
    statistics: [emptySeries],
    compareData: {
      a3: {
        name: '光照度',
        unit: 'cd/m^2',
        currentValue: 20,
        statistics: a3Statistics
      },
      a4: {
        name: '总云量',
        unit: 'cd/m^2',
        currentValue: 10,
        statistics: a4Statistics
      }
    }
  },
}

export const chartsData: Record<string, ProcessedChartData> = baseChartsData