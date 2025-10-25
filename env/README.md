# 环境变量配置

## 📁 文件说明

### 基础配置
- `env.base` - 基础环境变量，所有环境共享
- `.env.development` - 开发环境配置（本地开发使用）
- `.env.production` - 生产环境配置（正式服务器部署）
- `.env.production.test` - 测试环境配置（测试服务器部署）

### 配置项说明

#### API 配置
- `VITE_API_BASE_URL` - API 基础路径（生产环境使用 `/api`）
- `VITE_API_PROXY_TARGET` - 开发环境 API 代理目标（仅开发环境）
- `VITE_API_TIMEOUT` - API 请求超时时间

#### 跨应用跳转配置
- `VITE_ADMIN_URL` - Admin 应用完整 URL（用于 Portal → Admin 跳转）
- `VITE_PORTAL_URL` - Portal 应用完整 URL（用于 Admin → Portal 跳转）
- `VITE_ADMIN_BASE_PATH` - Admin 应用基础路径（默认 `/cm`）

#### WebSocket 配置
- `VITE_IOT_WS_URL` - IoT 实时数据 WebSocket 地址

#### 应用配置
- `VITE_APP_TITLE` - 应用标题
- `VITE_APP_VERSION` - 应用版本
- `VITE_ENABLE_MSW` - 是否启用 Mock Service Worker
- `VITE_DEV_TOOLS` - 是否启用开发者工具

## 🚀 使用方法

### 开发环境
```bash
# 1. 确保 .env.development 配置正确
# 2. 启动开发服务器
npm run dev
```

### 生产环境打包
```bash
# 生产服务器
cd apps/admin
npm run build

# 测试服务器
cd apps/admin
npm run build:test
```

## ⚙️ 部署前配置

### 1. 测试服务器配置
修改 `.env.production.test`:
```bash
VITE_ADMIN_URL=http://test.yourdomain.com/cm
VITE_PORTAL_URL=http://test.yourdomain.com/login
VITE_IOT_WS_URL=wss://test.yourdomain.com/ws/iot/realtime
```

### 2. 生产服务器配置
修改 `.env.production`:
```bash
VITE_ADMIN_URL=https://yourdomain.com/cm
VITE_PORTAL_URL=https://yourdomain.com/login
VITE_IOT_WS_URL=wss://yourdomain.com/ws/iot/realtime
```

## 🔍 环境变量优先级

Vite 加载环境变量的优先级（从高到低）：
1. `.env.[mode].local` （git ignored）
2. `.env.[mode]`
3. `.env.local` （git ignored）
4. `.env`

## 📝 注意事项

1. **开发环境** 使用 Vite proxy 代理 API 请求
2. **生产环境** 使用相对路径 `/api`，需要 nginx 反向代理到后端
3. **域名配置** 必须在打包前修改为实际域名
4. **敏感信息** 使用 `.local` 后缀的文件，不要提交到 git
5. **环境变量** 必须以 `VITE_` 开头才能在客户端代码中访问

## 🔗 相关文档

- [部署说明](../部署说明.md)
- [Vite 环境变量文档](https://vitejs.dev/guide/env-and-mode.html)
