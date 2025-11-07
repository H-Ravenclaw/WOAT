# 认证与权限系统

## 📋 目录

- [认证系统](#认证系统)
- [权限系统](#权限系统)
- [跨应用认证](#跨应用认证)
- [实现细节](#实现细节)
- [使用指南](#使用指南)

## 认证系统

### 认证方式

WOAT 采用 **Cookie-based Session** 认证方式：

- ✅ HttpOnly Cookie 存储 Token
- ✅ 自动携带 Cookie
- ✅ 无需手动管理 Token
- ✅ 更安全（防 XSS）

### 认证流程

```
┌────────────┐
│ 用户访问   │
│ 登录页面   │
└─────┬──────┘
      │
      │ 1. 输入账号密码
      ▼
┌────────────┐
│ POST       │
│ /api/login │
└─────┬──────┘
      │
      │ 2. 服务器验证
      ▼
┌────────────┐
│ Set-Cookie │  ← 设置 HttpOnly Cookie
│ access_token│
└─────┬──────┘
      │
      │ 3. 返回用户信息
      ▼
┌────────────┐
│ 前端存储   │
│ 用户状态   │
└─────┬──────┘
      │
      │ 4. 跳转到应用
      ▼
┌────────────┐
│ Admin 或   │
│ Portal     │
└────────────┘
```

### Cookie 配置

#### 后端设置

```http
Set-Cookie: access_token=xxx;
  HttpOnly;           # 防止 JavaScript 访问（防 XSS）
  Secure;             # 仅 HTTPS 传输（生产环境）
  SameSite=Lax;       # 防 CSRF 攻击
  Path=/;             # 全局可访问
  Max-Age=86400;      # 24小时过期
  Domain=.example.com # 跨子域共享（可选）
```

#### 前端配置

```typescript
// Axios 配置
const apiClient = axios.create({
  withCredentials: true  // 自动携带 Cookie
})

// Vite 开发环境代理配置
proxy: {
  '/api': {
    target: 'https://cmiots.cn',
    changeOrigin: true,
    cookieDomainRewrite: { '*': 'localhost' },
    cookiePathRewrite: { '*': '/' }
  }
}
```

### 认证服务

#### AuthService API

```typescript
// packages/shared/src/services/auth/index.ts
export const authService = {
  // 登录
  login: async (credentials: LoginCredentials) => {
    const response = await authApi.login(credentials)
    // Cookie 由服务器设置，无需前端处理
    return response.data
  },
  
  // 获取当前用户
  getUserInfo: async () => {
    return await authApi.getUserInfo()
  },
  
  // 登出
  logout: async () => {
    await authApi.logout()
    // 跳转到登录页
    window.location.href = config.auth.loginUrl
  },
  
  // 刷新 Token（可选）
  refreshToken: async () => {
    return await authApi.refreshToken()
  }
}
```

#### Auth Store

```typescript
// 使用 Zustand 管理认证状态
interface AuthState {
  user: User | null
  isAuthenticated: boolean
  initialized: boolean
  
  setUser: (user: User | null) => void
  setInitialized: (initialized: boolean) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  initialized: false,
  
  setUser: (user) => set({ 
    user, 
    isAuthenticated: !!user 
  }),
  
  setInitialized: (initialized) => set({ initialized }),
  
  logout: () => {
    set({ user: null, isAuthenticated: false })
    authService.logout()
  }
}))
```

### 应用启动认证

#### bootstrapAuthApp

```typescript
// packages/shared/src/core/authBootstrap.ts
export async function bootstrapAuthApp(options: {
  sessionMode: 'cookie' | 'token'
  validateOnBoot: boolean
  publicRoutes: string[]
  fetchMe: () => Promise<User>
  setUser: (user: User | null) => void
  setInitialized: (initialized: boolean) => void
}): Promise<boolean> {
  try {
    // 1. 检查是否在公开路由
    if (isPublicRoute(options.publicRoutes)) {
      options.setInitialized(true)
      return true
    }
    
    // 2. 验证会话
    if (options.validateOnBoot) {
      const user = await options.fetchMe()
      options.setUser(user)
      options.setInitialized(true)
      return true
    }
    
    return false
  } catch (error) {
    // 3. 验证失败，跳转到登录页
    options.setInitialized(true)
    return false
  }
}
```

#### 在 Admin 中使用

```typescript
// apps/admin/src/app/main.tsx
async function bootstrap() {
  const ok = await bootstrapAuthApp({
    sessionMode: 'cookie',
    validateOnBoot: true,
    publicRoutes: ['/login', '/debug'],
    fetchMe: async () => {
      const user = await authApi.getUserInfo()
      return user
    },
    setUser: (user) => useAuthStore.getState().setUser(user),
    setInitialized: (init) => useAuthStore.getState().setInitialized(init)
  })
  
  if (ok) {
    // 初始化成功，渲染应用
    render(<App />)
  }
}

bootstrap()
```

## 权限系统

### 权限模型

WOAT 采用 **RBAC (Role-Based Access Control)** 权限模型：

```
User (用户)
  ↓ 1:N
Role (角色)
  ↓ 1:N
Permission (权限)
  ├── Menu (菜单权限)
  └── Action (操作权限)
```

### 权限类型

#### 1. 菜单权限 (Menu Permission)

控制菜单的显示/隐藏：

```typescript
// 菜单ID映射
export const menuIdMapping: Record<string, number> = {
  'dashboard': 1060,
  'system': 1065,
  'users': 1066,
  'roles': 1067,
  'iot': 1066,
  'products': 1266,
  'devices': 1069,
  // ...
}
```

#### 2. 操作权限 (Action Permission)

控制具体操作的可用性：

```typescript
// 操作ID映射
export const actionIdMapping: Record<string, number> = {
  'users:view': 1069,
  'users:add': 1124,
  'users:edit': 1125,
  'users:delete': 1126,
  'users:resetPassword': 1127,
  // ...
}
```

### 权限映射

#### 前后端权限映射

```typescript
// 后端权限字符串 → 前端权限 Key
export const backendPermToFrontendKeyMap: Record<string, string> = {
  'system:admin:view': 'users:view',
  'system:admin:add': 'users:add',
  'system:admin:edit': 'users:edit',
  'system:admin:delete': 'users:delete',
  
  'iot:product:view': 'products:view',
  'iot:product:add': 'products:add',
  // ...
}
```

#### 菜单操作映射

```typescript
// 定义每个菜单的可用操作
export const menuActionsMap: Record<string, MenuAction[]> = {
  'users': [
    { key: 'users:view', label: '查看' },
    { key: 'users:add', label: '新增' },
    { key: 'users:edit', label: '编辑' },
    { key: 'users:delete', label: '删除' },
    { key: 'users:resetPassword', label: '重置密码' },
  ],
  'products': [
    { key: 'products:view', label: '查看' },
    { key: 'products:add', label: '新增' },
    { key: 'products:edit', label: '编辑' },
    { key: 'products:delete', label: '删除' },
    { key: 'products:config', label: '配置物模型' },
    { key: 'products:switch', label: '启用/停用' },
  ],
  // ...
}
```

### 权限检查

#### PermissionService

```typescript
// packages/shared/src/services/permission/index.ts
class PermissionService {
  private permissions: Set<string> = new Set()
  
  // 设置权限列表
  setPermissions(permissions: string[]): void {
    this.permissions = new Set(permissions)
  }
  
  // 检查单个权限
  has(permission: string): boolean {
    if (this.permissions.size === 0) {
      return true  // 向后兼容：无权限数据时默认有权限
    }
    return this.permissions.has(permission)
  }
  
  // 检查多个权限（任一满足）
  hasAny(...permissions: string[]): boolean {
    return permissions.some(p => this.has(p))
  }
  
  // 检查多个权限（全部满足）
  hasAll(...permissions: string[]): boolean {
    return permissions.every(p => this.has(p))
  }
  
  // 检查角色
  hasRole(role: string): boolean {
    // 实现角色检查逻辑
  }
}

export const permissionService = new PermissionService()
```

#### usePagePermissions Hook

```typescript
// apps/admin/src/hooks/usePagePermissions.ts
export function usePagePermissions() {
  const location = useLocation()
  const { user } = useAuthStore()
  
  // 根据路径映射到资源名称
  const resourceMap: Record<string, string> = {
    '/system/users': 'users',
    '/system/roles': 'roles',
    '/iot/products': 'products',
    '/iot/devices': 'devices',
    // ...
  }
  
  const resource = resourceMap[location.pathname] || ''
  
  return useMemo(() => ({
    canView: permissionService.has(`${resource}:view`),
    canAdd: permissionService.has(`${resource}:add`),
    canEdit: permissionService.has(`${resource}:edit`),
    canDelete: permissionService.has(`${resource}:delete`),
    canExport: permissionService.has(`${resource}:export`),
    canImport: permissionService.has(`${resource}:import`),
    canSwitch: permissionService.has(`${resource}:switch`),
    canConfig: permissionService.has(`${resource}:config`),
    canAssignUser: permissionService.has(`${resource}:assignUser`),
    canResetPassword: permissionService.has(`${resource}:resetPassword`),
    canControl: permissionService.has(`${resource}:control`),
  }), [resource, user?.menuIds])
}
```

### 权限组件

#### PermissionButton

控制按钮的显示/隐藏：

```typescript
// apps/admin/src/components/PermissionButton/index.tsx
interface PermissionButtonProps extends ButtonProps {
  permission: string | string[]
  requireAll?: boolean
  showDisabled?: boolean
  fallback?: React.ReactNode
}

export const PermissionButton: React.FC<PermissionButtonProps> = ({
  permission,
  requireAll = false,
  showDisabled = false,
  fallback = null,
  children,
  ...buttonProps
}) => {
  const hasPermission = useMemo(() => {
    if (Array.isArray(permission)) {
      return requireAll
        ? permissionService.hasAll(...permission)
        : permissionService.hasAny(...permission)
    }
    return permissionService.has(permission)
  }, [permission, requireAll])
  
  if (!hasPermission) {
    if (showDisabled) {
      return <Button {...buttonProps} disabled>{children}</Button>
    }
    return <>{fallback}</>
  }
  
  return <Button {...buttonProps}>{children}</Button>
}
```

#### PermissionWrapper

控制任意内容的显示/隐藏：

```typescript
// apps/admin/src/components/PermissionButton/PermissionWrapper.tsx
interface PermissionWrapperProps {
  permissions: string | string[]
  requireAll?: boolean
  fallback?: React.ReactNode
  children: React.ReactNode
}

export const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
  permissions,
  requireAll = false,
  fallback = null,
  children
}) => {
  const hasPermission = useMemo(() => {
    if (Array.isArray(permissions)) {
      return requireAll
        ? permissionService.hasAll(...permissions)
        : permissionService.hasAny(...permissions)
    }
    return permissionService.has(permissions)
  }, [permissions, requireAll])
  
  return hasPermission ? <>{children}</> : <>{fallback}</>
}
```

## 跨应用认证

### 部署架构

#### 生产环境（同域部署）

```
https://example.com/
├── /login          → Portal 登录页
├── /dashboard      → Portal 数据大屏
└── /cm/            → Admin 管理后台
    ├── /cm/dashboard
    ├── /cm/system/users
    └── ...
```

Cookie 在同域下自动共享。

#### 开发环境（多端口）

```
http://localhost:5174/  → Portal (登录入口)
http://localhost:5173/  → Admin
```

通过 Vite proxy 实现 Cookie 共享：

```typescript
// vite.config.ts
proxy: {
  '/api': {
    target: 'https://cmiots.cn',
    changeOrigin: true,
    cookieDomainRewrite: { '*': 'localhost' },
    cookiePathRewrite: { '*': '/' }
  }
}
```

### 跨应用跳转

#### Portal → Admin

登录成功后跳转：

```typescript
// apps/portal/src/pages/login/index.tsx
const onSuccess = () => {
  const adminUrl = import.meta.env.DEV
    ? 'http://localhost:5173/cm/dashboard'
    : '/cm/dashboard'
  
  window.location.replace(adminUrl)
}
```

#### Admin → Portal

会话失效或退出时跳转：

```typescript
// 在 HTTP 拦截器中处理 401
if (error.response?.status === 401) {
  const portalLoginUrl = import.meta.env.DEV
    ? import.meta.env.VITE_PORTAL_URL_DEV
    : '/login'
  
  window.location.replace(portalLoginUrl)
}
```

### 环境变量配置

```bash
# env/.env.development
VITE_ADMIN_URL_DEV=http://localhost:5173
VITE_PORTAL_URL_DEV=http://localhost:5174/login
VITE_ADMIN_BASE_PATH=/cm

# env/.env.production
VITE_ADMIN_BASE_PATH=/cm
VITE_LOGIN_URL=/login
```

## 实现细节

### 菜单过滤

```typescript
// apps/admin/src/components/layouts/AdminMainLayout.tsx
function filterMenusByPermission(
  menus: MenuItem[],
  menuIds: number[]
): MenuItem[] {
  return menus
    .filter(menu => {
      const menuId = menuIdMapping[menu.key]
      return menuId && menuIds.includes(menuId)
    })
    .map(menu => ({
      ...menu,
      children: menu.children
        ? filterMenusByPermission(menu.children, menuIds)
        : undefined
    }))
}

// 使用
useEffect(() => {
  if (user?.menuIds && user.menuIds.length > 0) {
    const filtered = filterMenusByPermission(allMenuItems, user.menuIds)
    setFilteredMenuItems(filtered)
  }
}, [user?.menuIds])
```

### 权限加载

```typescript
// apps/admin/src/app/main.tsx
async function initPermissions() {
  try {
    // 1. 获取用户权限列表
    const permissions = await authApi.getPermissions()
    
    // 2. 转换后端权限为前端权限
    const frontendPerms = permissions.map(
      p => backendPermToFrontendKeyMap[p] || p
    )
    
    // 3. 设置到 PermissionService
    permissionService.setPermissions(frontendPerms)
    
    // 4. 存储到 Store
    useAuthStore.getState().setPermissions(frontendPerms)
  } catch (error) {
    console.error('权限加载失败:', error)
  }
}
```

## 使用指南

### 1. 页面级权限控制

```typescript
// 使用 ProtectedRoute
<Route
  path="/system/users"
  element={
    <ProtectedRoute
      isAuthenticated={isAuthenticated}
      element={<UserListPage />}
    />
  }
/>
```

### 2. 按钮级权限控制

```typescript
import { PermissionButton } from '@/components/PermissionButton'

function UserListPage() {
  return (
    <div>
      <PermissionButton permission="users:add" type="primary">
        新增用户
      </PermissionButton>
      
      <PermissionButton permission="users:export">
        导出数据
      </PermissionButton>
    </div>
  )
}
```

### 3. 区域级权限控制

```typescript
import { PermissionWrapper } from '@/components/PermissionButton'

function UserDetailPanel() {
  return (
    <div>
      <PermissionWrapper permissions="users:view">
        <UserInfo />
      </PermissionWrapper>
      
      <PermissionWrapper
        permissions={['users:edit', 'users:delete']}
        requireAll={false}  // 任一权限满足即可
      >
        <ActionButtons />
      </PermissionWrapper>
    </div>
  )
}
```

### 4. 获取页面权限

```typescript
import { usePagePermissions } from '@/hooks/usePagePermissions'

function UserListPage() {
  const { canAdd, canEdit, canDelete, canExport } = usePagePermissions()
  
  return (
    <div>
      {canAdd && <Button>新增</Button>}
      {canExport && <Button>导出</Button>}
      {/* ... */}
    </div>
  )
}
```

### 5. 代码中检查权限

```typescript
import { permissionService } from '@woat/shared'

function handleDelete() {
  if (!permissionService.has('users:delete')) {
    message.error('无删除权限')
    return
  }
  
  // 执行删除操作
}
```

## 安全最佳实践

### 1. Cookie 安全

- ✅ 使用 HttpOnly 防止 XSS
- ✅ 生产环境使用 Secure（HTTPS）
- ✅ 设置 SameSite 防止 CSRF
- ✅ 设置合理的过期时间

### 2. CSRF 防护

```typescript
// 使用 Double Submit Cookie 模式
// 后端设置 XSRF-TOKEN Cookie
// 前端在请求头中带上该值

axios.interceptors.request.use(config => {
  const xsrfToken = Cookies.get('XSRF-TOKEN')
  if (xsrfToken) {
    config.headers['X-XSRF-TOKEN'] = xsrfToken
  }
  return config
})
```

### 3. 权限校验

- ✅ 前端权限仅用于 UI 展示
- ✅ 后端必须进行权限校验
- ✅ 敏感操作进行二次确认
- ✅ 记录操作日志

### 4. 会话管理

- ✅ 定期刷新 Token
- ✅ 退出时清除会话
- ✅ 异常时自动跳转登录
- ✅ 单点登录管理

## 总结

WOAT 的认证与权限系统具有以下特点：

- ✅ **安全可靠** - Cookie-based + HttpOnly + CSRF 防护
- ✅ **细粒度控制** - 菜单权限 + 操作权限
- ✅ **易于使用** - 组件化封装 + Hooks
- ✅ **跨应用支持** - 统一会话管理
- ✅ **向后兼容** - 无权限数据时默认放行

---

**相关文档**:
- [整体架构](./overview.md)
- [部署指南](../deployment/deployment-guide.md)
- [权限组件文档](../components/permission-control.md)

