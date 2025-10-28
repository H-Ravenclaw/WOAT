# 网关管理模块

## 目录结构

```
gateways/
├── components/               # 共享组件
│   └── GatewayBase/         # 网关基础组件
│       ├── BaseGatewayList.tsx  # 基础列表组件（通用 CRUD）
│       ├── types.ts             # 共享类型定义
│       └── index.ts
├── dtu/                     # DTU 网关
│   ├── DtuGatewayPage.tsx   # DTU 网关主页面
│   └── types.ts             # DTU 类型定义
├── mqtt/                    # MQTT 客户端
│   └── MqttGatewayPage.tsx
├── modbus/                  # Modbus 网关
│   └── ModbusGatewayPage.tsx
├── plc/                     # PLC 设备
│   └── PlcGatewayPage.tsx
├── GatewayListPage.tsx      # 原有统一网关页面（保留）
└── README.md                # 本文档
```

## 功能说明

### 1. DTU 网关（`/iot/gateways/dtu`）
- **协议类型**: DTU/Modbus RTU
- **通信方式**: 串口通信
- **特点**: 
  - DTU 编号管理
  - 从站地址配置（0-247）
  - 数据格式配置（ABCD/BADC/CDAB/DCBA）

### 2. MQTT 客户端（`/iot/gateways/mqtt`）
- **协议类型**: MQTT
- **通信方式**: TCP/IP
- **特点**: 
  - 动态协议配置
  - Broker 连接管理
  - 主题订阅/发布

### 3. Modbus 网关（`/iot/gateways/modbus`）
- **协议类型**: Modbus TCP/RTU
- **通信方式**: TCP/IP 或串口
- **特点**: 
  - 支持 TCP 和 RTU 两种模式
  - 串口配置（RTU 模式）
  - IP/Port 配置（TCP 模式）
  - 从机地址管理

### 4. PLC 设备（`/iot/gateways/plc`）
- **协议类型**: 西门子、三菱等 PLC
- **通信方式**: TCP/IP
- **特点**: 
  - PLC 品牌/型号配置
  - 机架/槽位配置
  - 动态协议配置

> **注意**: Admin 应用与 Demo 的设计差异 - Admin 应用中，子设备管理功能在独立的"设备管理"页面中实现，网关管理页面仅负责网关本身的 CRUD 操作。

## 访问方式

### 侧边栏导航
```
IoT管理
  └─ 网关管理 ▼
      ├─ DTU网关        → /iot/gateways/dtu
      ├─ MQTT客户端     → /iot/gateways/mqtt
      ├─ Modbus网关     → /iot/gateways/modbus
      └─ PLC设备        → /iot/gateways/plc
```

### 直接 URL 访问
- DTU 网关: `http://localhost:5173/iot/gateways/dtu`
- MQTT 客户端: `http://localhost:5173/iot/gateways/mqtt`
- Modbus 网关: `http://localhost:5173/iot/gateways/modbus`
- PLC 设备: `http://localhost:5173/iot/gateways/plc`

## 共享组件说明

### `BaseGatewayList`

通用的网关列表管理组件，提供以下功能：
- ✅ 列表查询（SmartCrudPage 封装）
- ✅ 新增/编辑/删除操作
- ✅ 搜索/筛选功能
- ✅ 自定义操作列扩展
- ✅ 统一布局和交互

**使用示例**:
```typescript
<BaseGatewayList<GatewayType>
  title="网关标题"
  description="网关描述"
  endpoint="/api/endpoint"
  columns={columns}
  searchFields={searchFields}
  formFields={formFields}
  customActionRender={customActionRender}
/>
```

## API 端点映射

| 页面 | 端点前缀 | 查询 | 新增 | 编辑 | 删除 |
|------|----------|------|------|------|------|
| DTU 网关 | `/iot/dtu` | `/view` | `/add` | `/edit` | `/del` |
| MQTT 客户端 | `/iot/mqtt` | `/view` | `/add` | `/edit` | `/del` |
| Modbus 网关 | `/iot/modbus` | `/view` | `/add` | `/edit` | `/del` |
| PLC 设备 | `/iot/plc` | `/view` | `/add` | `/edit` | `/del` |

## 后续开发计划

### 📋 P0 高优先级
- [ ] 动态加载产品列表（`productId` 字段）
- [ ] 动态加载设备分组（`deviceGroupId` 字段）
- [ ] 地图选择组件集成（`address` 字段）

### 📋 P1 中优先级
- [ ] 动态协议配置表单（MQTT/Modbus/PLC）
- [ ] 网关状态实时监控（WebSocket）
- [ ] 网关连接/断开操作
- [ ] 网关重启功能

### 📋 P2 低优先级
- [ ] 网关设备批量导入/导出
- [ ] 网关历史数据查看
- [ ] 协议测试工具
- [ ] 网关配置模板

## 权限配置

### 菜单权限
```typescript
'iot:dtu:view'     → 'gateways-dtu'
'iot:mqtt:view'    → 'gateways-mqtt'
'iot:modbus:view'  → 'gateways-modbus'
'iot:plc:view'     → 'gateways-plc'
```

### 操作权限（待实现）
```typescript
'iot:dtu:add'      // 新增 DTU 网关
'iot:dtu:edit'     // 编辑 DTU 网关
'iot:dtu:del'      // 删除 DTU 网关
'iot:dtu:child'    // 子设备管理
// 其他网关类型类似...
```

## 与 Demo 项目的对比

| 维度 | Demo (Vue 2) | Admin (React) | 说明 |
|------|-------------|--------------|------|
| **组件复用** | 每个页面独立实现 | `BaseGatewayList` 基础组件 | ✅ 减少 70% 代码重复 |
| **类型安全** | ❌ 无类型 | ✅ TypeScript | ✅ 类型安全 |
| **子设备管理** | Drawer（全屏） | Drawer（85%宽度） | ✅ 更好的视觉层级 |
| **地图选择** | 高德地图 | 待实现 | ⚠️ 需要集成 |
| **协议配置** | 动态加载 | 待实现 | ⚠️ 需要实现 |

## 开发指南

### 添加新的网关类型

1. 在 `gateways/` 下创建新目录，如 `opcua/`
2. 创建类型定义 `types.ts`
3. 创建页面组件 `OpcuaGatewayPage.tsx`
4. 使用 `BaseGatewayList` 实现基础功能
5. 在 `menuConfig.ts` 中添加菜单项
6. 在 `AppRouter.tsx` 中添加路由
7. 在 `menuMapping.ts` 中添加权限映射

### 实现子设备管理

⚠️ **重要**: Admin 应用中，子设备管理在独立的"设备管理"页面中实现（`/iot/devices/xxx`），而不是在网关管理页面中。

如需参考 Demo 的子设备管理实现：
- DTU: `apps/demo/src/views/iot/dtu/index.vue`（第 61-124 行）
- MQTT: `apps/demo/src/views/iot/mqtt/index.vue`（第 73-137 行）
- Modbus: `apps/demo/src/views/iot/modbus/index.vue`（第 74-136 行）
- PLC: `apps/demo/src/views/iot/plc/index.vue`（第 81-137 行）

请在 `/iot/devices/` 路由下实现相应功能。

## 技术栈

- React 18 + TypeScript
- Ant Design 5
- SmartCrudPage（自定义 CRUD 组件）
- React Router 6（路由管理）
- Zustand（状态管理，如需要）

## 注意事项

⚠️ **重要提醒**:
1. **架构变更**: Admin 应用中，子设备管理在独立的"设备管理"页面（`/iot/devices/xxx`）实现，网关管理页面仅负责网关 CRUD
2. 产品列表、设备分组需要从后端动态加载
3. 地图选择功能需要集成地图组件（高德/百度/腾讯）
4. 动态协议配置需要后端提供配置元数据接口

