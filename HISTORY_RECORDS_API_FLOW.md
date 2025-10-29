# 设备历史记录查询 - API 调用流程

## 📋 概述

设备历史记录查询需要**按顺序调用两个 API**：
1. **GET /iot/modelApi/getSize** - 获取设备数据模型配置（keyPoint）
2. **GET /iot/collectData/pageList** - 使用 keyPoint 查询历史采集数据

## 🔄 完整调用流程

### 步骤 1: 用户点击历史记录按钮
```typescript
// DtuDeviceCardPage.tsx
<HistoryOutlined onClick={() => handleViewHistory(device)} />
```

### 步骤 2: 获取设备数据模型配置 (keyPoint)

⚠️ **重要**：必须使用设备的 `uid` 字段，而不是 `id` 字段！

```typescript
// 📊 步骤1: 获取设备配置
const handleViewHistory = async (device: Device) => {
  // ⚠️ 使用 uid 而不是 id
  const deviceUid = device.uid || device.id
  
  // 先获取设备的 keyPoint（使用 uid）
  const res = await iotService.getModelKeyPoint(String(deviceUid))
  const keyPoint = res.data
  
  // 📊 步骤2: 获取到 keyPoint
  if (!keyPoint) {
    message.warning('该设备暂无数据采集配置')
    return
  }
  
  // 📊 步骤3: 设置历史记录参数（使用 uid）
  setHistoryDeviceUid(String(deviceUid))
  setHistoryDeviceKeyPoint(keyPoint)
  setHistoryDeviceName(device.name)
  setShouldOpenHistory(true)
}
```

**API 请求**:
```http
GET /iot/modelApi/getSize?uid={deviceUid}
```
⚠️ **注意**：参数名是 `uid`，参数值也必须是设备的 `uid` 字段值，而不是 `id`！

**响应**:
```json
{
  "code": 200,
  "data": "kp-1234567890"  // keyPoint 字符串
}
```

### 步骤 3: 响应式触发查询
```typescript
// 📊 步骤4: 监听参数变化，自动打开 Modal
useEffect(() => {
  if (shouldOpenHistory && historyDeviceUid && historyDeviceKeyPoint) {
    console.log('📊 打开历史记录 Modal')
    historyController.actions.open()
    setShouldOpenHistory(false)
  }
}, [shouldOpenHistory, historyDeviceUid, historyDeviceKeyPoint])
```

### 步骤 4: 初始化时间范围并查询
```typescript
// useHistoryRecordsController.ts
const open = useCallback(() => {
  if (!uid) return
  
  // 📊 步骤4: 初始化时间范围并查询数据
  const { s, e } = initRange()  // 默认最近 24 小时
  setVisible(true)
  queryImpl(s, e, 1, pageSize)
}, [uid, keyPoint, initRange, queryImpl, pageSize])
```

### 步骤 5: 准备查询参数
```typescript
// useHistoryRecordsController.ts
const queryImpl = useCallback((qStart, qEnd, current = 1, size = pageSize) => {
  if (!uid || !keyPoint || !qStart || !qEnd) return
  
  // 📊 步骤5: 调用 /iot/collectData/pageList 接口
  return fetchRecords({
    uid,
    keyPoint,           // ← 关键参数：从步骤2获取
    startTime: qStart,
    endTime: qEnd,
    startTimestamp: qStart,
    endTimestamp: qEnd,
    current,
    size,
    order: 'desc'
  })
}, [uid, keyPoint, fetchRecords, pageSize])
```

### 步骤 6: 发起历史数据查询
```typescript
// useIotRecords.ts
const fetchRecords = async (params: RequestRecordsParams) => {
  // 📊 步骤6: 发起 API 请求 GET /iot/collectData/pageList
  const response = await iotService.getCollectDataPageList(params)
  const recordsData = response.data
  
  // 📊 步骤7: 接收到历史记录数据
  setRecords(recordsData.records)
  setPagination({
    current: recordsData.current,
    size: recordsData.size,
    total: recordsData.total,
    pages: recordsData.pages
  })
}
```

**API 请求**:
```http
GET /iot/collectData/pageList?uid={deviceUid}&keyPoint={keyPoint}&startTimestamp={start}&endTimestamp={end}&current=1&size=20&order=desc
```
⚠️ **注意**：`uid` 参数必须传入设备的 `uid` 字段值（如 "device-uid-123"），而不是 `id` 字段值（如 456）

**响应**:
```json
{
  "code": 200,
  "data": {
    "current": 1,
    "size": 20,
    "total": 150,
    "pages": 8,
    "records": [
      {
        "collectTime": "2024-01-28 14:30:00",
        "record": [
          {
            "address": "addr1",
            "fieldName": "温度",
            "value": "25.6",
            "unit": "℃"
          },
          {
            "address": "addr2",
            "fieldName": "湿度",
            "value": "65.2",
            "unit": "%"
          }
        ]
      }
    ]
  }
}
```

### 步骤 7: 渲染历史记录表格
```typescript
// HistoryRecordsModal.tsx
// 动态生成列
const columns = [
  { title: '采集时间', dataIndex: 'collectTime' },
  { title: '温度(℃)', dataIndex: 'addr1' },
  { title: '湿度(%)', dataIndex: 'addr2' }
]

// 转换数据格式
const dataSource = records.map(entry => ({
  collectTime: entry.collectTime,
  addr1: entry.record.find(r => r.address === 'addr1')?.value,
  addr2: entry.record.find(r => r.address === 'addr2')?.value
}))
```

## 🔍 控制台日志示例

```
📊 步骤1: 获取设备配置 { deviceId: 456, deviceUid: "device-uid-123", deviceName: "温度传感器01" }
📊 步骤2: 获取到 keyPoint { keyPoint: "kp-1234567890", uid: "device-uid-123" }
📊 步骤3: 设置历史记录参数 { uid: "device-uid-123", keyPoint: "kp-1234567890" }
📊 打开历史记录 Modal { uid: "device-uid-123", keyPoint: "kp-1234567890", deviceName: "温度传感器01" }
📊 步骤4: 初始化时间范围并查询数据 { uid: "device-uid-123", keyPoint: "kp-1234567890" }
📊 步骤5: 调用 /iot/collectData/pageList 接口 { uid: "device-uid-123", keyPoint: "kp-1234567890", timeRange: "2024-01-27 14:30:00 ~ 2024-01-28 14:30:00", page: 1, size: 20 }
📊 步骤6: 发起 API 请求 GET /iot/collectData/pageList { uid: "device-uid-123", keyPoint: "kp-1234567890", ... }
📊 步骤7: 接收到历史记录数据 { total: 150, pages: 8, current: 1, records: 20 }
```

⚠️ **注意日志中的区别**：
- `deviceId`: 456（数字，数据库主键）
- `deviceUid`: "device-uid-123"（字符串，设备唯一标识）
- **API 调用必须使用 deviceUid 而不是 deviceId**

## ✅ 关键要点

1. **⚠️ 使用 uid 而不是 id**：设备有两个标识字段
   - `id`: 数据库主键，用于前端显示和 CRUD 操作
   - `uid`: 设备唯一标识符，用于历史数据查询（必须使用此字段！）
   
2. **必须先获取 keyPoint**：没有 keyPoint 无法查询历史数据
   - API: `GET /iot/modelApi/getSize?uid={device.uid}`
   - ⚠️ 注意：参数名是 `uid`，值也必须是设备的 `uid` 字段
   
3. **keyPoint 是什么**：设备数据模型的唯一标识，定义了采集哪些字段

4. **两个 API 的依赖关系**：
   - `/iot/modelApi/getSize` → 获取 keyPoint（使用 device.uid）
   - `/iot/collectData/pageList` → 使用 keyPoint 查询数据（使用 device.uid）
   
5. **时间范围**：默认查询最近 24 小时，可通过 DatePicker 自定义

6. **分页查询**：支持翻页和调整每页条数

## 🚨 错误处理

### 设备无数据配置
```typescript
if (!keyPoint) {
  message.warning('该设备暂无数据采集配置')
  return
}
```

### 查询参数不完整
```typescript
if (!uid || !keyPoint || !qStart || !qEnd) {
  console.warn('📊 历史记录查询参数不完整')
  return
}
```

### API 调用失败
```typescript
try {
  const response = await iotService.getCollectDataPageList(params)
} catch (error) {
  console.error('❌ 获取历史记录失败:', error)
  message.error('历史记录加载失败')
}
```

## 📝 参考文件

- **API 定义**: `packages/shared/src/services/api/modules/iot.ts`
- **Hooks**: `packages/shared/src/hooks/useIotRecords.ts`
- **Modal 组件**: `packages/shared/src/components/HistoryRecordsModal/index.tsx`
- **页面集成**: `apps/admin/src/pages/iot/devices/dtu/DtuDeviceCardPage.tsx`
- **Demo 参考**: `apps/demo/src/views/iot/dtu/historyData/index.vue`

