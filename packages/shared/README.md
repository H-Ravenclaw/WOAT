# @woat/shared

> 企业级 React 组件库与服务框架 - 配置驱动、声明式开发、极致复用

## 概述

`@woat/shared` 是为 WOAT 项目提供的统一基础设施包，包含完整的类型系统、服务层、业务 Hooks、工具函数和样式系统。

## 特性

- 🎯 **配置驱动** - 通过配置即可生成完整功能
- 📘 **TypeScript** - 100% TypeScript 编写，完整的类型支持
- 🎨 **SASS 系统** - 专业的样式抽象和设计规范
- ⚡ **高性能** - 优化的请求处理和状态管理
- 🔧 **可扩展** - 模块化设计，易于扩展
- 📦 **零配置** - 开箱即用的企业级功能

## 安装

```bash
# 在 monorepo 项目中，shared 包已通过 workspace 链接
# 直接在其他包中引用即可
```

## 快速开始

### 1. 导入 TypeScript 模块

```typescript
import { 
  useSmartCrud,
  apiClient,
  authService,
  permissionService,
  dictService
} from '@woat/shared'

// 使用 CRUD Hook
const UserPage = () => {
  const crud = useSmartCrud({
    endpoint: '/core/admin',
    initialPageSize: 20
  })
  
  return (
    <div>
      {/* 渲染UI */}
    </div>
  )
}
```

### 2. 导入 SASS 样式

```scss
// 仅导入设计标记（变量、函数、mixins）
@use '@woat/shared/styles/abstracts' as *;

.my-component {
  padding: $spacing-md;
  @include flex-center;
  @include shadow('md');
}
```

## 核心模块

### 📦 类型系统 (`/types`)

完整的 TypeScript 类型定义：

- **基础类型**: BaseEntity, TreeNode, Option, DictItem
- **API类型**: ApiResponse, PaginatedData, SearchParams
- **CRUD类型**: CrudPageConfig, CrudPermissions, UseCrudOptions
- **表单类型**: FormFieldConfig, FormConfig, SearchFieldConfig
- **表格类型**: TableColumn, TableConfig
- **权限类型**: User, Role, Menu, Organization, PermissionCheck

### 🔌 服务层 (`/services`)

#### API 服务
```typescript
import { apiClient, authApi, userApi, deviceApi } from '@woat/shared'

// 使用API客户端
const response = await apiClient.get('/api/users')

// 使用特定模块
const users = await userApi.list({ current: 1, size: 10 })
```

#### 认证服务
```typescript
import { authService } from '@woat/shared'

// 登录
await authService.login({ account, password })

// 获取用户信息
const user = await authService.getUserInfo()

// 检查权限
if (authService.checkPermission('user:create')) {
  // 有权限
}
```

#### 权限服务
```typescript
import { permissionService } from '@woat/shared'

// 检查权限
permissionService.has('user:edit')
permissionService.hasAny('user:edit', 'user:delete')
permissionService.hasAll('user:edit', 'user:delete')

// 检查角色
permissionService.hasRole('admin')
```

#### 字典服务
```typescript
import { dictService } from '@woat/shared'

// 获取字典数据
const items = await dictService.get('sys_status')

// 获取选项（用于Select）
const options = await dictService.getOptions('sys_status')

// 获取字典标签
const label = await dictService.getLabel('sys_status', 1)
```

#### WebSocket 服务
```typescript
import { wsManager } from '@woat/shared'

// 创建连接
const ws = wsManager.create('iot', 'ws://localhost:8080/ws')
await ws.connect()

// 订阅消息
ws.on('device:data', (data) => {
  console.log('设备数据:', data)
})

// 发送消息
ws.sendMessage('device:control', { deviceId: 1, action: 'start' })
```

#### 存储服务
```typescript
import { storage, session } from '@woat/shared'

// LocalStorage
storage.set('key', 'value', 3600) // 1小时后过期
const value = storage.get('key')

// SessionStorage
session.set('temp', 'data')
```

### 🎣 Hooks 库 (`/hooks`)

#### useSmartCrud - 智能 CRUD Hook
```typescript
import { useSmartCrud } from '@woat/shared'

const crud = useSmartCrud({
  endpoint: '/core/admin',
  initialPageSize: 20,
  initialParams: { status: 'enabled' },
  defaultParams: { tenantId: 1 }
})

// 返回值
const {
  data,           // 列表数据
  total,          // 总数
  loading,        // 加载状态
  create,         // 创建方法
  update,         // 更新方法
  remove,         // 删除方法
  batchRemove,    // 批量删除
  search,         // 搜索方法
  refresh,        // 刷新方法
  selectedRows    // 选中的行
} = crud
```

#### useDict - 字典 Hook
```typescript
import { useDict } from '@woat/shared'

const { 
  items,      // 字典项
  options,    // 选项列表
  getLabel,   // 获取标签
  getColor,   // 获取颜色
  loading 
} = useDict('sys_status')
```

#### useWebSocket - WebSocket Hook
```typescript
import { useWebSocket } from '@woat/shared'

const { 
  isConnected, 
  lastMessage, 
  send 
} = useWebSocket('ws://localhost:8080')
```

#### useRequest - 通用请求 Hook
```typescript
import { useRequest } from '@woat/shared'

const { 
  data, 
  loading, 
  run, 
  refresh 
} = useRequest(fetchData, {
  manual: false,         // 自动执行
  pollingInterval: 5000, // 轮询
  cacheKey: 'users',     // 缓存
  cacheTime: 60000       // 缓存时间
})
```

### 🛠️ 工具函数 (`/utils`)

#### 格式化工具
```typescript
import { 
  formatMoney,
  formatNumber,
  formatPercent,
  formatFileSize,
  formatPhone,
  desensitize
} from '@woat/shared'

formatMoney(1000)           // ¥1,000.00
formatNumber(1000000)       // 1,000,000
formatPercent(0.856)        // 85.60%
formatFileSize(1024000)     // 1000.00 KB
formatPhone('13800138000')  // 138 0013 8000
desensitize('13800138000', 'phone') // 138****8000
```

#### 验证工具
```typescript
import { 
  isPhone,
  isEmail,
  isIdCard,
  isUrl,
  isEmpty
} from '@woat/shared'

isPhone('13800138000')      // true
isEmail('test@example.com') // true
isUrl('https://example.com') // true
```

#### 日期工具
```typescript
import { 
  formatDate,
  formatDateTime,
  fromNow,
  getDateRange,
  dayjs
} from '@woat/shared'

formatDate(new Date())                    // 2025-10-14
formatDateTime(new Date())                // 2025-10-14 15:30:00
fromNow('2025-10-14 12:00:00')           // 3小时前
getDateRange('today')                     // [开始时间, 结束时间]
dayjs().format('YYYY-MM-DD HH:mm:ss')    // 使用 dayjs
```

#### 树形工具
```typescript
import { 
  listToTree,
  treeToList,
  findTreeNode,
  filterTree
} from '@woat/shared'

const tree = listToTree(list, {
  idField: 'id',
  parentField: 'parentId'
})
```

### 🎨 SASS 样式系统 (`/styles`)

详细使用方法请参考 [SASS-GUIDE.md](./SASS-GUIDE.md)

#### 快速使用

```scss
// 仅导入抽象层（推荐）
@use '@woat/shared/styles/abstracts' as *;

.component {
  // 使用变量
  padding: $spacing-md;
  color: $primary;
  
  // 使用 mixins
  @include flex-center;
  @include shadow('md');
  
  // 响应式
  @include mobile {
    padding: $spacing-sm;
  }
}
```

#### 设计标记

- **颜色**: `$primary`, `$success`, `$warning`, `$danger`, `$info`
- **间距**: `$spacing-xs` 到 `$spacing-4xl` (4px-64px)
- **字体**: `$font-size-xs` 到 `$font-size-5xl` (12px-48px)
- **圆角**: `$radius-sm`, `$radius-md`, `$radius-lg`
- **阴影**: `$shadow-sm`, `$shadow-md`, `$shadow-lg`

#### Mixins 库

- **布局**: `flex-center`, `grid`, `absolute-center`
- **响应式**: `mobile`, `tablet`, `desktop`
- **文本**: `text-truncate`, `text-clamp`
- **视觉**: `shadow`, `gradient`, `glassmorphism`
- **动画**: `transition`, `animation`, `pulse`, `spin`

## 项目结构

```
packages/shared/
├── src/
│   ├── components/      # React组件
│   ├── constants/       # 常量定义
│   ├── contexts/        # React上下文
│   ├── hooks/           # 业务Hooks
│   ├── services/        # 服务层
│   │   ├── api/         # API服务
│   │   ├── auth/        # 认证服务
│   │   ├── dict/        # 字典服务
│   │   ├── permission/  # 权限服务
│   │   ├── storage/     # 存储服务
│   │   └── websocket/   # WebSocket服务
│   ├── styles/          # SASS样式系统
│   │   ├── abstracts/   # 抽象层（变量、函数、mixins）
│   │   ├── base/        # 基础样式
│   │   ├── components/  # 组件样式
│   │   ├── utilities/   # 工具类
│   │   └── themes/      # 主题
│   ├── types/           # TypeScript类型
│   ├── utils/           # 工具函数
│   └── index.ts         # 主入口
├── package.json
├── tsconfig.json
├── README.md            # 本文档
└── SASS-GUIDE.md        # SASS使用指南
```

## API 模块

### 系统管理 API

```typescript
import { userApi, roleApi, orgApi, menuApi, dictApi } from '@woat/shared'

// 用户管理
await userApi.list(params)
await userApi.create(data)
await userApi.update(data)
await userApi.delete(id)

// 角色管理
await roleApi.list(params)
await roleApi.assignPermissions(roleId, permissionIds)

// 组织管理
await orgApi.tree()
await orgApi.list(params)

// 字典管理
await dictApi.listTypes(params)
await dictApi.listData('type')
```

### IoT 物联网 API

```typescript
import { deviceApi, productApi, gatewayApi } from '@woat/shared'

// 设备管理
await deviceApi.list(params)
await deviceApi.getRealtimeData(deviceId)
await deviceApi.sendCommand(deviceId, command)

// 产品管理
await productApi.list(params)
await productApi.getModel(productId)

// 网关管理
await gatewayApi.list(params)
await gatewayApi.getChildDevices(gatewayId)
```

### 视频监控 API

```typescript
import { videoDeviceApi, channelApi, recordApi } from '@woat/shared'

// 视频设备
await videoDeviceApi.list(params)
await videoDeviceApi.getStatus(id)

// 通道管理
await channelApi.play(channelId)
await channelApi.ptzControl(channelId, 'up')

// 录像管理
await recordApi.list({ channelId, startTime, endTime })
```

## 常量

```typescript
import { 
  StorageKeys,
  HttpStatus,
  Pagination,
  DateFormat,
  WebSocketEvents
} from '@woat/shared'

// 使用常量
localStorage.setItem(StorageKeys.ACCESS_TOKEN, token)
if (response.code === HttpStatus.SUCCESS) { }
```

## React 上下文

```typescript
import { AuthProvider, PermissionProvider, useAuth, usePermission } from '@woat/shared'

// 在应用根部使用 Provider
<AuthProvider value={authValue}>
  <PermissionProvider value={permissionValue}>
    <App />
  </PermissionProvider>
</AuthProvider>

// 在组件中使用
const auth = useAuth()
const permission = usePermission()
```

## 开发指南

### 在其他项目中使用 shared

#### Admin 项目使用示例

```typescript
// admin/src/pages/users/UserPage.tsx
import { useSmartCrud, userApi } from '@woat/shared'

export const UserPage = () => {
  const crud = useSmartCrud({
    endpoint: '/core/admin'
  })
  
  return (
    <SmartCrudPage
      {...crud}
      columns={columns}
      formFields={formFields}
    />
  )
}
```

#### Portal 项目使用示例

```scss
// portal/src/styles/global.scss
@use '@woat/shared/styles/abstracts' as *;

.screen-layout {
  padding: $spacing-lg;
  background: linear-gradient(to bottom, $gray-9, $gray-10);
  
  @include mobile {
    padding: $spacing-sm;
  }
}
```

### 扩展 shared 包

#### 添加新的 API 模块

```typescript
// packages/shared/src/services/api/modules/custom.ts
import { apiClient } from '../client'

export const customApi = {
  list: (params) => apiClient.get('/custom/list', { params }),
  create: (data) => apiClient.post('/custom/add', data)
}

// 在 modules/index.ts 中导出
export * from './custom'
```

#### 添加新的 Hook

```typescript
// packages/shared/src/hooks/useCustom.ts
import { useState, useEffect } from 'react'

export function useCustom() {
  // 实现自定义 Hook
}

// 在 hooks/index.ts 中导出
export * from './useCustom'
```

## 编译和构建

```bash
# 类型检查
npm run type-check

# 开发模式（监听）
npm run dev

# 生产构建
npm run build
```

## 最佳实践

### 1. 使用类型定义

```typescript
import type { User, CrudResult } from '@woat/shared'

const users: User[] = []
const crud: CrudResult<User> = useSmartCrud({ endpoint: '/users' })
```

### 2. 统一错误处理

```typescript
import { ApiError } from '@woat/shared'

try {
  await userApi.create(data)
} catch (error) {
  if (error instanceof ApiError) {
    console.error(error.code, error.message)
  }
}
```

### 3. 使用设计标记

```scss
@use '@woat/shared/styles/abstracts' as *;

// ❌ 不要硬编码
.component {
  padding: 16px;
  color: #1890ff;
}

// ✅ 使用设计标记
.component {
  padding: $spacing-md;
  color: $primary;
}
```

### 4. 权限控制

```typescript
import { permissionService } from '@woat/shared'

// 在渲染前检查
if (permissionService.has('user:create')) {
  return <CreateButton />
}

// 使用 PermissionGate 组件（待实现）
<PermissionGate permission="user:create">
  <CreateButton />
</PermissionGate>
```

## 版本和更新

- **当前版本**: 1.0.0
- **Node.js**: >= 16.0.0
- **React**: >= 18.0.0
- **TypeScript**: >= 5.0.0

## 贡献指南

在修改 shared 包时请注意：

1. 保持向后兼容性
2. 添加完整的类型定义
3. 更新相关文档
4. 通过 TypeScript 类型检查
5. 遵循现有的代码风格

## License

Private - WOAT 项目内部使用

---

**注意**: 本包为 WOAT monorepo 项目的内部共享包，提供统一的基础设施支持。
