# 🔧 Admin 登录跳转问题 - 最终修复

## 📋 问题描述

**现象**：
访问 `localhost:5173/cm` 时登录失效，跳转到了 `localhost:5173/login`，而非环境变量配置的 `localhost:5174/login`。

## 🔍 问题根源

找到了**两个**导致问题的根本原因：

### 1️⃣ Admin 应用保留了 `/login` 路由
```typescript
// ❌ 错误：Admin 有自己的登录页
<Route 
  path="/login" 
  element={
    isAuthenticated ? 
      <Navigate to="/dashboard" replace /> : 
      <LoginPage />
  } 
/>
```

### 2️⃣ Shared 包中有硬编码的 `/login` 跳转

**位置 1**: `packages/shared/src/services/api/client.ts` line 220
```typescript
// ❌ 硬编码
window.location.href = '/login'
```

**位置 2**: `packages/shared/src/services/auth/index.ts` line 105
```typescript
// ❌ 硬编码
window.location.href = '/login'
```

## ✅ 完整修复方案

### 修复 1: 移除 Admin 的登录页路由

**文件**: `apps/admin/src/app/router/AppRouter.tsx`

```typescript
// ✅ 正确：Admin 不应该有自己的登录页
<Route 
  path="/login" 
  element={<PortalLoginRedirect />}
/>
```

同时移除 LoginPage 的导入：
```typescript
// ❌ 删除这行
// const LoginPage = React.lazy(() => import('../../pages/auth/LoginPage'))
```

### 修复 2: 修复 Shared 包中的硬编码

**文件 1**: `packages/shared/src/services/api/client.ts`

```typescript
// 添加导入
import { config, getLoginUrl } from '../../utils/config'

// 修复跳转
case HttpStatus.UNAUTHORIZED:
  localStorage.removeItem(StorageKeys.ACCESS_TOKEN)
  // ✅ 使用 getLoginUrl() 获取正确的登录页
  window.location.href = getLoginUrl()
  return new ApiError('登录已过期，请重新登录', status)
```

**文件 2**: `packages/shared/src/services/auth/index.ts`

```typescript
// 添加导入
import { config, getLoginUrl } from '../../utils/config'

// 修复跳转
async logout(): Promise<void> {
  try {
    await authApi.logout()
  } catch (error) {
    console.error('登出失败:', error)
  } finally {
    this.clearAuth()
    // ✅ 使用 getLoginUrl() 获取正确的登录页
    window.location.href = getLoginUrl()
  }
}
```

## 🎯 修复后的行为

### 开发环境 (localhost)

```
场景 1: 直接访问 Admin 登录页
http://localhost:5173/login
  ↓
PortalLoginRedirect 组件
  ↓
跳转到 http://localhost:5174/login ✅

场景 2: 未登录访问 Admin
http://localhost:5173/cm
  ↓
检测未登录
  ↓
PortalLoginRedirect 组件
  ↓
跳转到 http://localhost:5174/login ✅

场景 3: 登录失效 (401)
访问 API 收到 401
  ↓
client.ts 拦截器
  ↓
调用 getLoginUrl()
  ↓
返回 VITE_PORTAL_URL
  ↓
跳转到 http://localhost:5174/login ✅

场景 4: 主动退出登录
点击退出按钮
  ↓
AdminMainLayout handleLogout
  ↓
调用 getLoginUrl()
  ↓
返回 VITE_PORTAL_URL
  ↓
跳转到 http://localhost:5174/login ✅
```

### 生产环境

```
场景 1: 未登录访问
https://cmiots.cn/cm
  ↓
检测未登录
  ↓
PortalLoginRedirect 组件
  ↓
跳转到 /login (相对路径) ✅

场景 2: 登录失效 (401)
访问 API 收到 401
  ↓
client.ts 拦截器
  ↓
调用 getLoginUrl()
  ↓
返回 VITE_LOGIN_URL = /login
  ↓
跳转到 /login ✅

场景 3: 主动退出
点击退出按钮
  ↓
AdminMainLayout handleLogout
  ↓
跳转到 /login ✅
```

## 📝 getLoginUrl() 函数逻辑

**文件**: `packages/shared/src/utils/config.ts`

```typescript
export function getLoginUrl(): string {
  return config.auth.loginUrl
}

// config.auth.loginUrl 的计算逻辑
auth: {
  loginUrl: (() => {
    const isDevMode = isDev()
    
    if (isDevMode) {
      // 开发环境：使用环境变量配置的 Portal 登录 URL
      return getEnv('VITE_PORTAL_URL')  // http://localhost:5174/login
    }
    
    // 生产环境：使用根路径登录页
    return getEnv('VITE_LOGIN_URL')     // /login
  })()
}
```

## 🔑 环境变量配置

### 开发环境 (`.env.development`)
```bash
VITE_PORTAL_URL=http://localhost:5174/login
VITE_ADMIN_URL=http://localhost:5173/cm
```

### 生产环境 (`.env.production`)
```bash
VITE_LOGIN_URL=/login
VITE_ADMIN_URL=https://cmiots.cn/cm
# 或测试环境
VITE_ADMIN_URL=http://192.168.0.88/cm
```

## 🧪 验证步骤

### 1. 清理浏览器缓存和 localStorage
```javascript
// 在浏览器控制台执行
localStorage.clear()
```

### 2. 重启开发服务器
```bash
# Terminal 1 - Portal
cd apps/portal
npm run dev

# Terminal 2 - Admin
cd apps/admin
npm run dev
```

### 3. 测试未登录访问
```bash
# 直接访问 Admin
http://localhost:5173/cm

# 预期结果
✅ 自动跳转到 http://localhost:5174/login
✅ 显示 Portal 登录页面
```

### 4. 测试登录成功后跳转
```bash
# 在 Portal 登录
输入用户名密码 → 登录

# 预期结果
✅ 跳转到 http://localhost:5173/cm/dashboard
✅ 显示 Admin 首页
```

### 5. 测试退出登录
```bash
# 在 Admin 点击退出按钮
点击右上角用户菜单 → 退出登录

# 预期结果
✅ 跳转到 http://localhost:5174/login
✅ 显示 Portal 登录页面
```

### 6. 测试 401 登录失效
```bash
# 手动删除 Cookie 或等待 Token 过期
访问任意 Admin 页面触发 API 请求

# 预期结果
✅ 收到 401 响应
✅ 自动跳转到 http://localhost:5174/login
✅ 显示 Portal 登录页面
```

## ⚠️ 重要提醒

### ❌ 不要再恢复 Admin 的登录页！

**错误示范**：
```typescript
// ❌ 千万不要这样做！
<Route path="/login" element={<LoginPage />} />
```

**原因**：
1. Admin 有 `/login` 路由后，所有硬编码的 `/login` 都会被拦截
2. 即使使用了 `getLoginUrl()`，如果有相对路径 `/login` 也会匹配到 Admin 的路由
3. 导致跨应用登录逻辑混乱

### ✅ 正确的架构设计

```
Portal (5174端口)
  ├── /login          ← 唯一的登录入口
  ├── /home
  └── /screens/*

Admin (5173端口)
  ├── /cm/dashboard
  ├── /cm/system/*
  ├── /cm/iot/*
  └── /cm/login       ← ❌ 不应该存在！应重定向到 Portal
```

## 🎉 修复完成

现在，所有场景下的登录跳转都会正确跳转到 Portal 登录页：

- ✅ 未登录访问 Admin → Portal 登录页
- ✅ 登录失效 (401) → Portal 登录页
- ✅ 主动退出登录 → Portal 登录页
- ✅ 直接访问 Admin /login → Portal 登录页

**开发和生产环境都能正常工作！** 🚀

## 📚 相关文档

- [跨应用登录逻辑验证](./跨应用登录逻辑验证.md)
- [环境变量配置说明](./env/README.md)
