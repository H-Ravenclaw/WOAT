# WOAT 项目架构总览

## 📋 目录

- [整体架构](#整体架构)
- [技术选型](#技术选型)
- [Monorepo 架构](#monorepo-架构)
- [应用层设计](#应用层设计)
- [共享包设计](#共享包设计)
- [数据流](#数据流)
- [技术亮点](#技术亮点)

## 整体架构

### 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                         前端层                               │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Portal     │  │    Admin     │  │    Demo      │      │
│  │  数据大屏     │  │  管理后台     │  │  Vue演示      │      │
│  │ (React TS)   │  │ (React TS)   │  │  (Vue 3)     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                │                   │               │
│         └────────────────┴───────────────────┘               │
│                          │                                   │
│                  ┌───────────────┐                           │
│                  │  @woat/shared │                           │
│                  │   共享代码库   │                           │
│                  └───────────────┘                           │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/WebSocket
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                         后端层                               │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  用户服务 │  │ IoT服务  │  │ 视频服务  │  │ 告警服务  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│         │           │              │             │          │
│         └───────────┴──────────────┴─────────────┘          │
│                          │                                   │
│                  ┌───────────────┐                           │
│                  │   数据库层     │                           │
│                  │ (MySQL/Redis) │                           │
│                  └───────────────┘                           │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                        设备层                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │IoT设备1   │  │IoT设备2   │  │  网关     │  │ 摄像头    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 系统分层

#### 1. 表现层 (Presentation Layer)

**职责**: 用户界面展示和交互

- **Portal (数据大屏)**: 
  - 实时数据可视化
  - 3D 地球展示
  - 告警监控大屏
  - 视频监控墙

- **Admin (管理后台)**:
  - 用户/角色/权限管理
  - IoT 设备管理
  - 系统配置管理
  - 数据查询和报表

- **Demo (演示应用)**:
  - Vue 技术栈演示
  - 功能原型验证

#### 2. 应用层 (Application Layer)

**职责**: 业务逻辑处理

- 状态管理 (Zustand)
- 数据请求 (TanStack Query)
- 路由管理 (React Router)
- 表单处理 (React Hook Form)
- 权限控制 (Permission Service)

#### 3. 服务层 (Service Layer)

**职责**: API 调用和数据处理

- 认证服务 (Auth Service)
- API 客户端 (API Client)
- WebSocket 管理 (WebSocket Manager)
- 存储服务 (Storage Service)
- 字典服务 (Dict Service)

#### 4. 数据层 (Data Layer)

**职责**: 数据持久化和缓存

- 本地存储 (LocalStorage)
- 会话存储 (SessionStorage)
- 请求缓存 (TanStack Query Cache)
- Cookie (认证 Token)

## 技术选型

### 前端技术栈

#### 核心框架

| 技术 | 版本 | 选型理由 |
|------|------|---------|
| **React** | 18.2+ | 生态成熟、性能优秀、Hooks API 强大 |
| **TypeScript** | 5.0+ | 类型安全、代码提示、重构友好 |
| **Vite** | 5.0+ | 构建速度快、开发体验好、配置简单 |

#### UI 组件库

| 技术 | 用途 | 选型理由 |
|------|------|---------|
| **Ant Design** | 企业级 UI | 组件丰富、设计规范、文档完善 |
| **Three.js** | 3D 可视化 | 功能强大、性能优秀、社区活跃 |
| **ECharts** | 数据图表 | 图表类型丰富、性能好、配置灵活 |

#### 状态管理

| 技术 | 用途 | 选型理由 |
|------|------|---------|
| **Zustand** | 客户端状态 | API 简洁、性能好、体积小 |
| **TanStack Query** | 服务端状态 | 自动缓存、请求优化、错误处理 |
| **React Hook Form** | 表单状态 | 性能优秀、API 友好、验证强大 |

#### 样式方案

| 技术 | 用途 | 选型理由 |
|------|------|---------|
| **SASS** | CSS 预处理 | 功能强大、嵌套清晰、变量管理 |
| **CSS Modules** | 样式隔离 | 避免冲突、按需加载、可维护性高 |

### 构建工具

| 技术 | 用途 | 选型理由 |
|------|------|---------|
| **Yarn Berry** | 包管理 | PnP 模式快、Workspace 强大 |
| **ESLint** | 代码检查 | 规则丰富、可配置性强 |
| **Prettier** | 代码格式化 | 统一风格、自动格式化 |
| **Vitest** | 单元测试 | 与 Vite 集成、速度快 |
| **Playwright** | E2E 测试 | 跨浏览器、稳定性好 |

## Monorepo 架构

### 为什么选择 Monorepo？

#### 优势

1. **代码复用** - 共享组件、工具函数、类型定义
2. **统一版本管理** - 依赖版本统一，避免版本冲突
3. **原子提交** - 跨项目修改一次提交，保持一致性
4. **重构便利** - 统一重构，影响范围可控
5. **开发体验** - 统一的开发工具和规范

#### Workspace 结构

```
WOAT/
├── apps/              # 应用目录
│   ├── admin/         # @woat/admin
│   ├── portal/        # @woat/portal
│   └── demo/          # @woat/demo
├── packages/          # 共享包目录
│   └── shared/        # @woat/shared
└── package.json       # 根配置
```

### Yarn Berry Workspaces

#### 配置 (package.json)

```json
{
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "packageManager": "yarn@4.0.2"
}
```

#### PnP (Plug'n'Play) 模式

- **零安装** - node_modules 不再必需
- **更快的安装** - 依赖解析更快
- **严格的依赖** - 避免幽灵依赖

### TypeScript Project References

#### 配置结构

```typescript
// tsconfig.base.json - 基础配置
{
  "compilerOptions": {
    "strict": true,
    "moduleResolution": "bundler",
    "jsx": "react-jsx"
    // ...
  }
}

// tsconfig.json - 根配置
{
  "references": [
    { "path": "./apps/admin" },
    { "path": "./apps/portal" },
    { "path": "./packages/shared" }
  ]
}

// apps/admin/tsconfig.json - Admin 配置
{
  "extends": "../../tsconfig.base.json",
  "references": [
    { "path": "../../packages/shared" }
  ]
}
```

#### 优势

- **增量编译** - 只编译修改的项目
- **类型共享** - 跨项目类型检查
- **依赖图** - 明确的项目依赖关系

## 应用层设计

### Admin 管理后台

#### 技术栈

- React 18 + TypeScript
- Ant Design 5
- React Router v6
- Zustand + TanStack Query

#### 核心功能模块

```
apps/admin/src/
├── pages/              # 页面组件
│   ├── system/         # 系统管理（用户、角色、组织）
│   ├── iot/            # IoT 管理（设备、产品、网关）
│   ├── alarm/          # 告警管理
│   ├── video/          # 视频监控
│   └── dashboard/      # 仪表盘
├── components/         # 组件
│   ├── layouts/        # 布局组件
│   └── PermissionButton/  # 权限按钮
├── hooks/              # Hooks
│   └── usePagePermissions.ts
├── services/           # 服务
│   └── store/          # Zustand Store
├── config/             # 配置
│   └── menuMapping.ts  # 菜单权限映射
└── router/             # 路由配置
```

#### 路由结构

```typescript
/cm/                    # Admin 基础路径
├── dashboard           # 仪表盘
├── system/             # 系统管理
│   ├── users           # 用户管理
│   ├── roles           # 角色管理
│   ├── orgs            # 组织管理
│   └── configs         # 系统配置
├── iot/                # IoT 管理
│   ├── products        # 产品管理
│   ├── devices         # 设备管理
│   ├── gateways        # 网关管理
│   └── device-groups   # 设备分组
└── alarm/              # 告警管理
    ├── event-source    # 事件源
    ├── scene-linkage   # 场景联动
    └── records         # 告警记录
```

### Portal 数据大屏

#### 技术栈

- React 18 + TypeScript
- Three.js / WebGL
- ECharts
- SCSS + CSS Modules

#### 核心功能模块

```
apps/portal/src/
├── pages/              # 页面组件
│   ├── home/           # 首页
│   ├── iot/            # IoT 数据展示
│   ├── video/          # 视频监控墙
│   └── alarm/          # 告警大屏
├── ArcaneKit/          # 3D 可视化引擎
│   ├── core/           # 核心引擎
│   ├── effects/        # 特效系统
│   └── loaders/        # 资源加载器
└── components/         # 组件
    ├── EarthScene/     # 地球场景
    ├── DataCard/       # 数据卡片
    └── VideoWall/      # 视频墙
```

## 共享包设计

### @woat/shared 架构

#### 目录结构

```
packages/shared/src/
├── components/         # 共享组件
│   ├── AdminPageWrapper/    # Admin 页面包装器
│   ├── PermissionButton/    # 权限按钮
│   └── PageLoading/         # 页面加载
├── hooks/              # 共享 Hooks
│   ├── useSmartCrud.ts      # CRUD Hook
│   ├── useDict.ts           # 字典 Hook
│   ├── usePermission.ts     # 权限 Hook
│   └── useWebSocket.ts      # WebSocket Hook
├── services/           # 服务层
│   ├── api/            # API 模块
│   │   ├── client.ts        # Axios 客户端
│   │   └── modules/         # API 模块
│   ├── auth/           # 认证服务
│   ├── permission/     # 权限服务
│   ├── dict/           # 字典服务
│   ├── storage/        # 存储服务
│   └── websocket/      # WebSocket 服务
├── types/              # TypeScript 类型
│   ├── base.ts              # 基础类型
│   ├── api.ts               # API 类型
│   ├── crud.ts              # CRUD 类型
│   ├── form.ts              # 表单类型
│   ├── table.ts             # 表格类型
│   └── permission.ts        # 权限类型
├── utils/              # 工具函数
│   ├── format.ts            # 格式化工具
│   ├── validate.ts          # 验证工具
│   ├── date.ts              # 日期工具
│   ├── tree.ts              # 树形工具
│   └── request.ts           # 请求工具
├── styles/             # SASS 样式系统
│   ├── abstracts/      # 抽象层（变量、函数、mixins）
│   ├── base/           # 基础样式
│   ├── components/     # 组件样式
│   ├── utilities/      # 工具类
│   └── themes/         # 主题系统
└── constants/          # 常量定义
```

#### 导出策略

```typescript
// packages/shared/src/index.ts
export * from './types'
export * from './services'
export * from './hooks'
export * from './utils'
export * from './constants'
export * from './components'
```

#### 使用方式

```typescript
// 在 Admin 或 Portal 中使用
import { 
  useSmartCrud,          // Hooks
  apiClient,             // 服务
  formatDate,            // 工具函数
  type User              // 类型
} from '@woat/shared'
```

## 数据流

### 请求流程

```
┌─────────────┐
│  Component  │ ──┐
└─────────────┘   │
                  │ 1. 调用 Hook
┌─────────────┐   │    (useSmartCrud)
│   Hooks     │ ◄─┘
└─────────────┘
      │
      │ 2. 调用 API Service
      ▼
┌─────────────┐
│ API Service │
└─────────────┘
      │
      │ 3. HTTP 请求
      ▼
┌─────────────┐
│   Backend   │
└─────────────┘
      │
      │ 4. 返回数据
      ▼
┌─────────────┐
│TanStack     │
│Query Cache  │ ──┐
└─────────────┘   │
                  │ 5. 更新状态
┌─────────────┐   │
│  Component  │ ◄─┘
│  Re-render  │
└─────────────┘
```

### 状态管理流程

#### 客户端状态 (Zustand)

```typescript
// 定义 Store
const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false })
}))

// 组件中使用
const { user, logout } = useAuthStore()
```

#### 服务端状态 (TanStack Query)

```typescript
// 定义查询
const { data, isLoading } = useQuery({
  queryKey: ['users', { page: 1 }],
  queryFn: () => userApi.list({ page: 1, size: 10 })
})

// 定义变更
const mutation = useMutation({
  mutationFn: userApi.create,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
  }
})
```

### WebSocket 数据流

```
┌─────────────┐
│  Component  │
└─────────────┘
      │
      │ 1. 订阅主题
      ▼
┌─────────────┐
│ useWebSocket│
└─────────────┘
      │
      │ 2. 建立连接
      ▼
┌─────────────┐
│  WS Manager │
└─────────────┘
      │
      │ 3. WebSocket 连接
      ▼
┌─────────────┐
│   Backend   │
└─────────────┘
      │
      │ 4. 推送消息
      ▼
┌─────────────┐
│  Component  │
│   Update    │
└─────────────┘
```

## 技术亮点

### 1. 配置驱动开发

通过配置即可生成完整的 CRUD 页面：

```typescript
const crud = useSmartCrud({
  endpoint: '/core/admin',
  initialPageSize: 20
})
```

### 2. 类型安全

100% TypeScript 覆盖，完整的类型推导：

```typescript
// 类型自动推导
const users = await userApi.list({ page: 1 })
//    ^? PaginatedData<User>
```

### 3. 统一的样式系统

基于 SASS 的设计系统，支持变量、函数、mixins：

```scss
@use '@woat/shared/styles/abstracts' as *;

.component {
  padding: $spacing-md;
  @include flex-center;
  @include mobile {
    padding: $spacing-sm;
  }
}
```

### 4. 权限控制

细粒度的权限控制：

```typescript
// 菜单级权限
const { canAdd, canEdit } = usePagePermissions()

// 按钮级权限
<PermissionButton permission="users:delete">
  删除
</PermissionButton>
```

### 5. 实时数据

WebSocket 实时数据推送：

```typescript
const { data, send } = useWebSocket('ws://...')

useEffect(() => {
  send('subscribe', { deviceId: '001' })
}, [])
```

### 6. 性能优化

- **代码分割** - 路由级别的懒加载
- **请求缓存** - TanStack Query 自动缓存
- **虚拟滚动** - 大数据表格优化
- **GPU 加速** - CSS 动画使用 transform

## 总结

WOAT 项目采用现代化的 Monorepo 架构，通过 Yarn Berry Workspaces 和 TypeScript Project References 实现了高效的代码组织和共享。项目技术栈成熟稳定，架构清晰合理，具有良好的可维护性和扩展性。

关键特点：
- ✅ **模块化设计** - 清晰的分层和职责划分
- ✅ **类型安全** - 100% TypeScript 覆盖
- ✅ **代码复用** - 共享包统一管理
- ✅ **开发体验** - 配置驱动、快速开发
- ✅ **性能优秀** - 多层次的性能优化

---

**相关文档**:
- [认证与权限系统](./auth-permission.md)
- [状态管理](./state-management.md)
- [样式系统](./styling.md)

