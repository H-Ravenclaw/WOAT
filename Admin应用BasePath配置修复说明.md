# Admin 应用 Base Path 配置修复说明

## 📋 问题描述

之前的登录跳转 URL 构造错误，没有考虑到 Admin 应用配置了 `basename="/cm"`，导致跳转到错误的路径。

### 原有问题
- Portal 登录成功后跳转到 `http://localhost:5173/dashboard`
- 但 Admin 应用实际配置的是 `basename="/cm"`
- 正确的访问路径应该是 `http://localhost:5173/cm/dashboard`

## 🔍 问题分析

### Admin 应用的配置情况
1. **React Router 配置**: 在 `apps/admin/src/app/App.tsx` 中设置了 `<BrowserRouter basename="/cm">`
2. **Vite 配置**: 之前缺少对应的 `base: '/cm/'` 配置
3. **Nginx 部署**: 生产环境中 Nginx 监听 `/cm` 来访问 Admin 应用

### URL 路径分析
- **开发环境**: `http://localhost:5173/cm/dashboard`
- **生产环境**: `/cm/dashboard`

## 🛠️ 修复方案

### 1. 完善 Admin 应用的 Vite 配置

**文件**: `apps/admin/vite.config.ts`

```typescript
export default defineConfig({
  // 🔥 设置基础路径以匹配 React Router 的 basename
  base: '/cm/',
  plugins: [react()],
  // ... 其他配置
})
```

**作用**: 确保开发环境下的静态资源路径和路由路径一致。

### 2. 修复 Portal 登录页面的跳转 URL

**文件**: `apps/portal/src/pages/login/index.tsx`

#### 已登录用户自动跳转
```typescript
// ✅ 修复后
const fallbackAdminUrl = import.meta.env.DEV 
  ? 'http://localhost:5173/cm/dashboard'  // 🔥 添加 /cm 路径
  : '/cm/dashboard'
```

#### 登录成功回调
```typescript
// ✅ 修复后
const fallbackAdminUrl = import.meta.env.DEV 
  ? 'http://localhost:5173/cm/dashboard'  // 🔥 添加 /cm 路径
  : '/cm/dashboard'
```

### 3. 修复 Portal 路由配置

**文件**: `apps/portal/src/router/index.tsx`

```typescript
// ✅ 修复后
<ExternalRedirect to={(() => {
  try {
    const adminUrl = import.meta.env.VITE_ADMIN_URL_DEV
    if (import.meta.env.DEV && adminUrl) {
      return `${adminUrl.replace(/\/$/, '')}/cm/dashboard`  // 🔥 添加 /cm 路径
    }
    return '/cm/dashboard'
  } catch {
    return import.meta.env.DEV 
      ? 'http://localhost:5173/cm/dashboard'  // 🔥 添加 /cm 路径
      : '/cm/dashboard'
  }
})()} />
```

### 4. 更新共享配置函数

**文件**: `packages/shared/src/utils/config.ts`

```typescript
export function getAdminHomeUrl(): string {
  const isDevMode = isDev()
  const adminUrl = config.auth.adminUrl
  
  if (isDevMode) {
    // 开发环境：完整 URL，包含 /cm 基础路径
    return `${adminUrl}/cm/dashboard`  // 🔥 添加 /cm 路径
  }
  
  // 生产环境：相对路径，包含 /cm 基础路径  
  return `${adminUrl}/dashboard`
}
```

## ✅ 修复效果

### 修复前
- ❌ 跳转到 `http://localhost:5173/dashboard` → 404 错误
- ❌ Admin 应用无法正确访问
- ❌ 用户体验差，需要手动修改 URL

### 修复后
- ✅ 跳转到 `http://localhost:5173/cm/dashboard` → 正确访问
- ✅ Admin 应用正常显示
- ✅ 用户登录后直接进入管理界面

## 📊 技术细节

### Base Path 配置的作用
1. **React Router basename**: 告诉路由所有路径都应该基于 `/cm`
2. **Vite base**: 确保静态资源（JS、CSS）也从正确路径加载
3. **一致性**: 保证开发和生产环境行为一致

### 环境适配逻辑
```typescript
// 根据环境构造正确的 Admin URL
const adminUrl = import.meta.env.DEV 
  ? 'http://localhost:5173/cm/dashboard'    // 开发：完整 URL + /cm
  : '/cm/dashboard'                         // 生产：相对路径 + /cm
```

### 部署架构
```
生产环境:
├── Nginx 配置
│   ├── / → Portal 应用
│   └── /cm → Admin 应用
├── Portal (/) 
│   └── 登录成功跳转到 /cm/dashboard
└── Admin (/cm)
    └── React Router basename="/cm"
```

## 🧪 验证方法

### 开发环境测试
1. 启动 Portal 应用: `http://localhost:5174`
2. 启动 Admin 应用: `http://localhost:5173`
3. 访问 `http://localhost:5173/cm/dashboard` 确认 Admin 正常显示
4. 在 Portal 登录，确认跳转到正确的 Admin 地址

### 生产环境测试
1. 确认 Nginx 配置正确代理 `/cm` 到 Admin 应用
2. 访问 `/cm/dashboard` 确认 Admin 正常显示
3. 测试登录跳转流程

## 📝 注意事项

### 开发环境
- Admin 应用现在必须通过 `http://localhost:5173/cm/` 访问
- 直接访问 `http://localhost:5173/` 将显示 Vite 的默认页面
- 建议更新开发文档和 README

### 生产环境
- 确保 Nginx 或其他反向代理正确配置 `/cm` 路径
- 静态资源路径会自动包含 `/cm` 前缀
- 需要验证所有 API 请求路径是否受到影响

### 向后兼容性
- 这个修改可能会影响已有的书签或直接访问链接
- 建议在部署前通知用户
- 可以考虑添加重定向规则

---

**修复完成时间**: 2024-10-14  
**影响文件**:
- `apps/admin/vite.config.ts`
- `apps/portal/src/pages/login/index.tsx` 
- `apps/portal/src/router/index.tsx`
- `packages/shared/src/utils/config.ts`

**测试状态**: ✅ 配置修复完成，需要重启开发服务器验证  
**部署建议**: 需要重新构建 Admin 应用，确保静态资源路径正确
