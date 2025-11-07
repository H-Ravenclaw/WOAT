# WOAT 开发指南

## 📋 目录

- [开发环境搭建](#开发环境搭建)
- [项目结构](#项目结构)
- [开发工作流](#开发工作流)
- [代码规范](#代码规范)
- [组件开发](#组件开发)
- [样式开发](#样式开发)
- [API 开发](#api-开发)
- [调试技巧](#调试技巧)

## 开发环境搭建

### 1. 安装工具

#### 必需工具

```bash
# Node.js 18+
node --version  # 确保 >= 18.0.0

# 启用 Corepack（管理包管理器版本）
corepack enable

# 验证 Yarn Berry
yarn --version  # 应该显示 4.0.2
```

#### 推荐工具

- **VS Code** - 推荐的 IDE
- **Git** - 版本控制
- **Chrome DevTools** - 调试工具

### 2. VS Code 配置

#### 安装扩展

```json
// 推荐扩展列表
{
  "recommendations": [
    "dbaeumer.vscode-eslint",           // ESLint
    "esbenp.prettier-vscode",           // Prettier
    "bradlc.vscode-tailwindcss",        // CSS 智能提示
    "sysoev.language-stylus",           // SCSS 支持
    "christian-kohler.path-intellisense", // 路径智能提示
    "ZixuanChen.vitest-explorer"        // Vitest 测试
  ]
}
```

#### 工作区设置

```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "files.associations": {
    "*.css": "scss"
  },
  "scss.lint.unknownAtRules": "ignore"
}
```

### 3. 项目初始化

```bash
# 1. 克隆项目
git clone <repository-url>
cd WOAT

# 2. 安装 Yarn SDKs（VS Code 集成）
yarn dlx @yarnpkg/sdks vscode

# 3. 安装依赖
yarn install

# 4. 配置环境变量（可选）
# 查看 env/README.md 了解详情

# 5. 启动开发服务器
yarn dev:all
```

### 4. 验证安装

```bash
# 类型检查
yarn type-check

# 代码检查
yarn lint

# 运行测试
yarn test
```

## 项目结构

### Monorepo 结构

```
WOAT/
├── apps/                       # 应用目录
│   ├── admin/                  # Admin 管理后台
│   │   ├── src/
│   │   │   ├── pages/          # 页面组件
│   │   │   ├── components/     # 组件
│   │   │   ├── hooks/          # Hooks
│   │   │   ├── services/       # 服务
│   │   │   ├── config/         # 配置
│   │   │   ├── router/         # 路由
│   │   │   └── assets/         # 资源
│   │   ├── vite.config.ts
│   │   └── package.json
│   │
│   ├── portal/                 # Portal 数据大屏
│   │   └── src/
│   │       ├── pages/
│   │       ├── components/
│   │       └── ArcaneKit/      # 3D 引擎
│   │
│   └── demo/                   # Vue 演示应用
│
├── packages/                   # 共享包
│   └── shared/                 # @woat/shared
│       └── src/
│           ├── components/     # 共享组件
│           ├── hooks/          # 共享 Hooks
│           ├── services/       # API 服务
│           ├── types/          # TypeScript 类型
│           ├── utils/          # 工具函数
│           └── styles/         # SASS 样式系统
│
├── docs/                       # 项目文档
├── env/                        # 环境变量
├── public/                     # 静态资源
└── scripts/                    # 脚本工具
```

### 关键文件说明

| 文件 | 说明 |
|------|------|
| `package.json` | 根配置，定义 workspaces 和脚本 |
| `tsconfig.base.json` | TypeScript 基础配置 |
| `tsconfig.json` | TypeScript 项目引用配置 |
| `.yarnrc.yml` | Yarn Berry 配置 |
| `.eslintrc.json` | ESLint 配置 |
| `.prettierrc` | Prettier 配置 |

## 开发工作流

### 日常开发流程

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 创建功能分支
git checkout -b feature/user-management

# 3. 启动开发服务器
yarn dev:admin  # 或 yarn dev:portal

# 4. 编写代码...

# 5. 运行检查
yarn lint        # 代码检查
yarn type-check  # 类型检查
yarn test        # 运行测试

# 6. 提交代码
git add .
git commit -m "feat(admin): 添加用户管理页面"
git push origin feature/user-management

# 7. 创建 Pull Request
```

### 开发服务器命令

```bash
# 启动单个应用
yarn dev:admin              # Admin（端口 5173）
yarn dev:portal             # Portal（端口 5174）

# 并行启动多个应用
yarn dev:all                # 同时启动 Admin 和 Portal

# 指定端口启动
yarn workspace @woat/admin dev --port 3000
```

### 构建和预览

```bash
# 构建单个应用
yarn build:admin
yarn build:portal

# 构建所有应用
yarn build

# 预览构建产物
yarn preview:admin
yarn preview:portal
```

## 代码规范

### TypeScript 规范

#### 类型定义

```typescript
// ✅ 使用 interface 定义对象类型
interface User {
  id: number
  name: string
  email: string
  role: UserRole
}

// ✅ 使用 type 定义联合类型和复杂类型
type UserRole = 'admin' | 'user' | 'guest'
type UserWithOptional = Omit<User, 'email'> & { email?: string }

// ✅ 使用泛型
interface ApiResponse<T> {
  code: number
  data: T
  message: string
}

// ❌ 避免使用 any
const data: any = {}  // 不推荐

// ✅ 使用 unknown 或具体类型
const data: unknown = {}
const user: User = data as User  // 需要类型断言时
```

#### 函数定义

```typescript
// ✅ 明确的参数和返回类型
function fetchUser(id: number): Promise<User> {
  return userApi.detail(id)
}

// ✅ 可选参数和默认值
function createUser(
  name: string,
  email: string,
  role: UserRole = 'user'
): Promise<User> {
  // ...
}

// ✅ 解构参数使用 interface
interface CreateUserParams {
  name: string
  email: string
  role?: UserRole
}

function createUser(params: CreateUserParams): Promise<User> {
  // ...
}
```

#### React 组件

```typescript
// ✅ 函数组件 + TypeScript
interface UserListProps {
  initialPage?: number
  pageSize?: number
  onUserClick?: (user: User) => void
}

export const UserList: React.FC<UserListProps> = ({
  initialPage = 1,
  pageSize = 10,
  onUserClick
}) => {
  // 组件实现
}

// ✅ 使用泛型组件
interface TableProps<T> {
  data: T[]
  columns: ColumnConfig<T>[]
  onRowClick?: (row: T) => void
}

function Table<T>({ data, columns, onRowClick }: TableProps<T>) {
  // ...
}
```

### 命名规范

```typescript
// ✅ 文件命名
UserList.tsx           // 组件文件（PascalCase）
userService.ts         // 服务文件（camelCase）
user-list.module.scss  // 样式文件（kebab-case）
types.ts               // 类型定义文件

// ✅ 变量命名
const userName = 'John'           // camelCase
const MAX_RETRIES = 3             // UPPER_CASE（常量）
const user: User = {}             // 类型使用 PascalCase

// ✅ 函数命名
function fetchUserList() {}       // 动词开头
function handleButtonClick() {}   // handle + 事件
function isAuthenticated() {}     // 布尔值用 is/has/can
```

### ESLint 规则

```javascript
// .eslintrc.json（关键规则）
{
  "rules": {
    "no-console": "warn",              // 警告 console.log
    "no-debugger": "error",            // 禁止 debugger
    "@typescript-eslint/no-explicit-any": "warn",  // 警告 any
    "@typescript-eslint/no-unused-vars": "error",  // 禁止未使用变量
    "react-hooks/rules-of-hooks": "error",         // Hook 规则
    "react-hooks/exhaustive-deps": "warn"          // 依赖数组检查
  }
}
```

### Prettier 配置

```json
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "es5",
  "tabWidth": 2,
  "printWidth": 100,
  "arrowParens": "avoid"
}
```

### Git 提交规范

#### Commit Message 格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

#### Type 类型

| Type | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(admin): 添加用户管理页面` |
| `fix` | Bug 修复 | `fix(shared): 修复权限检查逻辑` |
| `docs` | 文档更新 | `docs(readme): 更新部署文档` |
| `style` | 代码格式 | `style(admin): 统一代码缩进` |
| `refactor` | 重构 | `refactor(portal): 重构图表组件` |
| `perf` | 性能优化 | `perf(shared): 优化 API 请求缓存` |
| `test` | 测试 | `test(admin): 添加用户模块测试` |
| `chore` | 构建/工具 | `chore(deps): 升级依赖版本` |

#### 示例

```bash
# 新功能
git commit -m "feat(admin): 添加设备管理页面"

# Bug 修复
git commit -m "fix(shared): 修复日期格式化bug

- 修复时区转换错误
- 添加边界情况处理
- 更新测试用例

Fixes #123"

# 文档更新
git commit -m "docs(deployment): 更新 Nginx 配置说明"

# 破坏性变更
git commit -m "feat(shared)!: 重构 API 客户端

BREAKING CHANGE: API 客户端接口完全重构，需要更新所有调用方"
```

## 组件开发

### 创建新组件

```bash
# 在 Admin 中创建组件
apps/admin/src/components/UserCard/
├── index.tsx                # 组件入口
├── UserCard.tsx             # 组件实现
├── UserCard.module.scss     # 组件样式
└── types.ts                 # 类型定义（可选）
```

### 组件模板

```typescript
// UserCard.tsx
import React from 'react'
import { Card } from 'antd'
import type { User } from '@woat/shared'
import styles from './UserCard.module.scss'

interface UserCardProps {
  user: User
  onEdit?: (user: User) => void
  onDelete?: (user: User) => void
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  onEdit,
  onDelete
}) => {
  const handleEdit = () => {
    onEdit?.(user)
  }

  const handleDelete = () => {
    onDelete?.(user)
  }

  return (
    <Card className={styles.userCard}>
      <div className={styles.header}>
        <h3>{user.name}</h3>
        <span className={styles.role}>{user.role}</span>
      </div>
      <div className={styles.content}>
        <p>{user.email}</p>
      </div>
      <div className={styles.actions}>
        <button onClick={handleEdit}>编辑</button>
        <button onClick={handleDelete}>删除</button>
      </div>
    </Card>
  )
}
```

```typescript
// index.tsx
export { UserCard } from './UserCard'
export type { UserCardProps } from './UserCard'
```

### 使用 Shared 组件

```typescript
import {
  AdminPageWrapper,
  PermissionButton,
  useSmartCrud
} from '@woat/shared'

function UserListPage() {
  const crud = useSmartCrud({
    endpoint: '/core/admin'
  })

  return (
    <AdminPageWrapper
      title="用户管理"
      description="管理系统用户账号"
    >
      <PermissionButton permission="users:add" type="primary">
        新增用户
      </PermissionButton>
      {/* ... */}
    </AdminPageWrapper>
  )
}
```

## 样式开发

### SASS 架构

```scss
// 导入 Shared 样式系统
@use '@woat/shared/styles/abstracts' as *;

.userCard {
  // 使用设计变量
  padding: $spacing-md;
  border-radius: $radius-md;
  background: $bg-primary;

  // 使用 mixins
  @include shadow('md');
  @include transition(all, $duration-normal);

  // 响应式
  @include mobile {
    padding: $spacing-sm;
  }

  &:hover {
    @include shadow('lg');
  }
}
```

### 设计变量

```scss
// 颜色
$primary          // 主色
$success          // 成功色
$warning          // 警告色
$danger           // 危险色

// 间距（8px 网格）
$spacing-xs       // 4px
$spacing-sm       // 8px
$spacing-md       // 16px
$spacing-lg       // 24px
$spacing-xl       // 32px

// 字体大小
$font-size-xs     // 12px
$font-size-sm     // 14px
$font-size-md     // 14px
$font-size-lg     // 16px
$font-size-xl     // 18px

// 圆角
$radius-sm        // 2px
$radius-md        // 4px
$radius-lg        // 8px

// 阴影
$shadow-sm
$shadow-md
$shadow-lg
```

### 常用 Mixins

```scss
// 布局
@include flex-center;
@include grid($cols, $gap);
@include absolute-center;

// 文本
@include text-truncate;
@include text-clamp($lines);

// 响应式
@include mobile { }
@include tablet { }
@include desktop { }

// 动画
@include transition($property, $duration);
@include animation($name, $duration);

// 视觉效果
@include shadow($level);
@include gradient($deg, $colors...);
@include glassmorphism($blur, $opacity);
```

详细使用请参考 [SASS 样式指南](../../packages/shared/SASS-GUIDE.md)

## API 开发

### 创建 API 模块

```typescript
// packages/shared/src/services/api/modules/device.ts
import { apiClient } from '../client'
import type { Device, PaginatedData, ApiResponse } from '@woat/shared'

export const deviceApi = {
  // 列表查询
  list: (params: {
    current: number
    size: number
    keyword?: string
  }) => {
    return apiClient.get<PaginatedData<Device>>('/iot/device/page', {
      params
    })
  },

  // 详情查询
  detail: (id: number) => {
    return apiClient.get<Device>(`/iot/device/${id}`)
  },

  // 创建
  create: (data: Partial<Device>) => {
    return apiClient.post<Device>('/iot/device/add', data)
  },

  // 更新
  update: (data: Partial<Device>) => {
    return apiClient.put<Device>('/iot/device/edit', data)
  },

  // 删除
  delete: (id: number) => {
    return apiClient.delete(`/iot/device/remove/${id}`)
  },

  // 批量删除
  batchDelete: (ids: number[]) => {
    return apiClient.delete('/iot/device/remove', { data: { ids } })
  }
}
```

### 在组件中使用

```typescript
import { deviceApi } from '@woat/shared'

function DeviceList() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchDevices()
  }, [])

  const fetchDevices = async () => {
    setLoading(true)
    try {
      const response = await deviceApi.list({
        current: 1,
        size: 10
      })
      setDevices(response.records)
    } catch (error) {
      message.error('获取设备列表失败')
    } finally {
      setLoading(false)
    }
  }

  // ...
}
```

### 使用 TanStack Query

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { deviceApi } from '@woat/shared'

function DeviceList() {
  const queryClient = useQueryClient()

  // 查询
  const { data, isLoading } = useQuery({
    queryKey: ['devices', { page: 1 }],
    queryFn: () => deviceApi.list({ current: 1, size: 10 })
  })

  // 变更
  const createMutation = useMutation({
    mutationFn: deviceApi.create,
    onSuccess: () => {
      // 刷新列表
      queryClient.invalidateQueries({ queryKey: ['devices'] })
      message.success('创建成功')
    }
  })

  const handleCreate = (data: Partial<Device>) => {
    createMutation.mutate(data)
  }

  // ...
}
```

## 调试技巧

### 浏览器调试

```typescript
// 1. 使用 debugger
function handleClick() {
  debugger  // 浏览器会在此处暂停
  // ...
}

// 2. 使用 console
console.log('变量值:', variable)
console.table(users)  // 表格形式显示数组
console.time('操作耗时')
// ... 执行操作
console.timeEnd('操作耗时')

// 3. 查看组件树
// React DevTools
// 在浏览器扩展中安装 React DevTools

// 4. 查看网络请求
// Chrome DevTools → Network
```

### VS Code 调试

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Admin",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/apps/admin",
      "sourceMapPathOverrides": {
        "webpack:///src/*": "${webRoot}/*"
      }
    }
  ]
}
```

### React 性能分析

```typescript
// 使用 React Profiler
import { Profiler } from 'react'

function onRenderCallback(
  id,
  phase,
  actualDuration,
  baseDuration,
  startTime,
  commitTime
) {
  console.log(`${id} ${phase} 渲染耗时: ${actualDuration}ms`)
}

<Profiler id="UserList" onRender={onRenderCallback}>
  <UserList />
</Profiler>
```

### 常见问题排查

#### 1. 样式不生效

```bash
# 检查 SASS 变量导入
# 确保 vite.config.ts 中配置了 additionalData

# 检查类名是否正确
# CSS Modules 的类名需要通过 styles.className 访问
```

#### 2. 类型错误

```bash
# 运行类型检查
yarn type-check

# 清理构建缓存
rm -rf apps/*/dist
rm -rf apps/*/node_modules/.vite
```

#### 3. 依赖问题

```bash
# 清理并重新安装
yarn cache clean
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules
yarn install
```

#### 4. 热更新不工作

```bash
# 检查 Vite 配置
# 检查文件是否被 .gitignore 忽略
# 重启开发服务器
```

## 测试

### 单元测试

```typescript
// UserCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { UserCard } from './UserCard'

describe('UserCard', () => {
  const mockUser = {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'admin'
  }

  it('should render user information', () => {
    render(<UserCard user={mockUser} />)
    
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('john@example.com')).toBeInTheDocument()
  })

  it('should call onEdit when edit button clicked', () => {
    const onEdit = vi.fn()
    render(<UserCard user={mockUser} onEdit={onEdit} />)
    
    fireEvent.click(screen.getByText('编辑'))
    expect(onEdit).toHaveBeenCalledWith(mockUser)
  })
})
```

### 运行测试

```bash
# 运行所有测试
yarn test

# 监听模式
yarn test --watch

# 生成覆盖率报告
yarn test --coverage

# 测试 UI
yarn test:ui
```

## 总结

开发 WOAT 项目的关键要点：

1. ✅ **遵循 TypeScript 规范** - 明确的类型定义
2. ✅ **使用 Shared 包** - 最大化代码复用
3. ✅ **遵循 SASS 规范** - 使用设计变量和 mixins
4. ✅ **遵循提交规范** - 清晰的提交历史
5. ✅ **编写测试** - 保证代码质量

---

**相关文档**:
- [整体架构](../architecture/overview.md)
- [SASS 样式指南](../../packages/shared/SASS-GUIDE.md)
- [Shared 包文档](../../packages/shared/README.md)

