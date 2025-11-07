# WOAT 项目部署指南

## 📋 目录

- [环境要求](#环境要求)
- [构建打包](#构建打包)
- [生产部署](#生产部署)
- [Nginx 配置](#nginx-配置)
- [跨应用部署](#跨应用部署)
- [环境变量配置](#环境变量配置)
- [部署检查](#部署检查)

## 环境要求

### 服务器要求

| 项目 | 最低配置 | 推荐配置 |
|------|---------|---------|
| **CPU** | 2核 | 4核+ |
| **内存** | 4GB | 8GB+ |
| **磁盘** | 20GB | 50GB+ |
| **操作系统** | CentOS 7+ / Ubuntu 18.04+ | Ubuntu 20.04+ |

### 软件环境

| 软件 | 版本要求 | 说明 |
|------|---------|------|
| **Nginx** | 1.18+ | Web 服务器 |
| **Node.js** | 18.0+ | 构建环境（非运行时） |
| **Yarn** | 4.0+ | 包管理器（构建时） |

### 后端服务

- API 后端服务已部署并可访问
- WebSocket 服务已启动
- 数据库已配置完成

## 构建打包

### 1. 安装依赖

```bash
# 确保使用 Yarn Berry
corepack enable

# 安装所有依赖
yarn install
```

### 2. 配置环境变量

修改生产环境配置：

```bash
# 编辑生产环境配置
vim env/.env.production
```

关键配置项：

```bash
# API 配置
VITE_API_BASE_URL=/api

# 跨应用配置
VITE_ADMIN_BASE_PATH=/cm
VITE_LOGIN_URL=/login

# WebSocket 配置
VITE_IOT_WS_URL=wss://yourdomain.com/ws/iot/realtime

# 应用配置
VITE_ENABLE_MSW=false
VITE_DEV_TOOLS=false
```

### 3. 构建应用

#### 构建 Portal

```bash
cd apps/portal
yarn build

# 构建产物位于 apps/portal/dist/
```

#### 构建 Admin

```bash
cd apps/admin
yarn build

# 构建产物位于 apps/admin/dist/
```

#### 构建所有应用

```bash
# 在项目根目录执行
yarn build

# 依次构建 admin 和 portal
```

### 4. 验证构建产物

```bash
# 检查 Portal 构建产物
ls -lh apps/portal/dist/
# 应该看到:
# - index.html
# - assets/
# - models/
# - textures/

# 检查 Admin 构建产物
ls -lh apps/admin/dist/
# 应该看到:
# - index.html
# - assets/
```

## 生产部署

### 部署架构

```
Domain: https://yourdomain.com
├── /                   → Portal 应用（数据大屏）
│   ├── /login          → 登录页
│   └── /dashboard      → 大屏首页
├── /cm/                → Admin 应用（管理后台）
│   ├── /cm/dashboard   → 仪表盘
│   ├── /cm/system/     → 系统管理
│   └── /cm/iot/        → IoT 管理
└── /api/               → 后端 API（反向代理）
```

### 部署目录结构

```bash
# 创建应用目录
sudo mkdir -p /var/www/woat/{portal,admin}

# 设置权限
sudo chown -R www-data:www-data /var/www/woat
```

### 上传构建产物

#### 方式一：SCP 上传

```bash
# 上传 Portal
scp -r apps/portal/dist/* user@server:/var/www/woat/portal/

# 上传 Admin
scp -r apps/admin/dist/* user@server:/var/www/woat/admin/
```

#### 方式二：使用 rsync

```bash
# 上传 Portal（增量同步）
rsync -avz --delete apps/portal/dist/ user@server:/var/www/woat/portal/

# 上传 Admin
rsync -avz --delete apps/admin/dist/ user@server:/var/www/woat/admin/
```

#### 方式三：Git + CI/CD

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Enable Corepack
        run: corepack enable
      
      - name: Install dependencies
        run: yarn install
      
      - name: Build applications
        run: yarn build
      
      - name: Deploy to server
        uses: easingthemes/ssh-deploy@main
        env:
          SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
          REMOTE_HOST: ${{ secrets.REMOTE_HOST }}
          REMOTE_USER: ${{ secrets.REMOTE_USER }}
          SOURCE: "apps/*/dist/"
          TARGET: "/var/www/woat/"
```

## Nginx 配置

### 完整配置示例

```nginx
# /etc/nginx/sites-available/woat
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # 强制跳转到 HTTPS（生产环境推荐）
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    # SSL 证书配置
    ssl_certificate /etc/nginx/ssl/yourdomain.com.crt;
    ssl_certificate_key /etc/nginx/ssl/yourdomain.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    # 安全头部
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # 字符集
    charset utf-8;
    
    # 访问日志
    access_log /var/log/nginx/woat-access.log;
    error_log /var/log/nginx/woat-error.log;
    
    # ===================================
    # Portal 应用（根路径）
    # ===================================
    location / {
        root /var/www/woat/portal;
        index index.html;
        try_files $uri $uri/ /index.html;
        
        # 缓存配置
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # ===================================
    # Admin 应用（/cm 路径）
    # ===================================
    location ^~ /cm/ {
        alias /var/www/woat/admin/;
        index index.html;
        try_files $uri $uri/ /cm/index.html;
        
        # 处理子路由
        location ~ ^/cm/(.*)$ {
            try_files $uri $uri/ /cm/index.html;
        }
        
        # 缓存配置
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # ===================================
    # API 反向代理
    # ===================================
    location /api {
        proxy_pass http://backend:8080/api;
        proxy_http_version 1.1;
        
        # 请求头配置
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Cookie 配置（重要！）
        proxy_pass_request_headers on;
        proxy_set_header Cookie $http_cookie;
        
        # 超时配置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        # 缓冲配置
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
    }
    
    # ===================================
    # WebSocket 代理
    # ===================================
    location /ws {
        proxy_pass http://backend:8080/ws;
        proxy_http_version 1.1;
        
        # WebSocket 升级
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        
        # 请求头配置
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        
        # 超时配置（WebSocket 需要长连接）
        proxy_connect_timeout 7d;
        proxy_send_timeout 7d;
        proxy_read_timeout 7d;
    }
    
    # ===================================
    # Gzip 压缩
    # ===================================
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/rss+xml
        font/truetype
        font/opentype
        application/vnd.ms-fontobject
        image/svg+xml;
}
```

### 配置详解

#### 1. 路径匹配优先级

```nginx
location = /cm          # 精确匹配（最高优先级）
location ^~ /cm/        # 前缀匹配（次高优先级）
location ~ \.js$        # 正则匹配
location /cm/           # 普通前缀匹配
location /              # 通用匹配（最低优先级）
```

#### 2. try_files 说明

```nginx
# Portal
try_files $uri $uri/ /index.html;
# 1. 先查找 $uri 文件
# 2. 再查找 $uri/ 目录
# 3. 最后返回 /index.html（支持 React Router）

# Admin
try_files $uri $uri/ /cm/index.html;
# 注意：Admin 的回退路径是 /cm/index.html
```

#### 3. alias vs root

```nginx
# root 用法
location /cm/ {
    root /var/www/woat/admin;  # 最终路径：/var/www/woat/admin/cm/
}

# alias 用法（推荐）
location /cm/ {
    alias /var/www/woat/admin/;  # 最终路径：/var/www/woat/admin/
    # 注意：alias 路径末尾必须有斜杠！
}
```

### 启用 Nginx 配置

```bash
# 1. 创建软链接
sudo ln -s /etc/nginx/sites-available/woat /etc/nginx/sites-enabled/

# 2. 测试配置
sudo nginx -t

# 3. 重启 Nginx
sudo systemctl restart nginx

# 或重载配置（推荐，不中断服务）
sudo systemctl reload nginx
```

## 跨应用部署

### Cookie 共享配置

#### 同域部署（推荐）

```
https://example.com/      # Portal
https://example.com/cm/   # Admin
```

Cookie 自动在同域下共享，无需额外配置。

#### 跨子域部署

```
https://portal.example.com/  # Portal
https://admin.example.com/   # Admin
```

后端需要设置 Cookie Domain：

```http
Set-Cookie: access_token=xxx; Domain=.example.com; ...
```

### 跨域配置（如果需要）

```nginx
# 在 API location 中添加 CORS 头部
location /api {
    # ...其他配置
    
    # CORS 配置
    add_header Access-Control-Allow-Origin $http_origin;
    add_header Access-Control-Allow-Credentials true;
    add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS";
    add_header Access-Control-Allow-Headers "Authorization, Content-Type, X-XSRF-TOKEN";
    
    # 预检请求
    if ($request_method = 'OPTIONS') {
        return 204;
    }
}
```

## 环境变量配置

### 生产环境配置

```bash
# env/.env.production
# API 配置
VITE_API_BASE_URL=/api
VITE_API_TIMEOUT=10000

# 认证配置
VITE_LOGIN_URL=/login
VITE_TOKEN_KEY=access_token

# 跨应用配置
VITE_ADMIN_BASE_PATH=/cm

# WebSocket 配置
VITE_IOT_WS_URL=wss://yourdomain.com/ws/iot/realtime

# 应用配置
VITE_APP_TITLE=气象数据监测云平台
VITE_APP_VERSION=1.0.0

# 生产优化
VITE_ENABLE_MSW=false
VITE_DEV_TOOLS=false
```

### 测试环境配置

```bash
# env/.env.production.test
# API 配置
VITE_API_BASE_URL=/api

# 跨应用配置（测试服务器地址）
VITE_ADMIN_URL=http://test.yourdomain.com/cm
VITE_PORTAL_URL=http://test.yourdomain.com/login

# WebSocket 配置
VITE_IOT_WS_URL=wss://test.yourdomain.com/ws/iot/realtime

# 开发工具（测试环境可启用）
VITE_DEV_TOOLS=true
```

### 构建指定环境

```bash
# 构建生产环境
yarn build --mode production

# 构建测试环境
yarn build --mode production.test
```

## 部署检查

### 1. 文件检查清单

```bash
# Portal 检查
[ ] /var/www/woat/portal/index.html
[ ] /var/www/woat/portal/assets/
[ ] /var/www/woat/portal/models/
[ ] /var/www/woat/portal/textures/

# Admin 检查
[ ] /var/www/woat/admin/index.html
[ ] /var/www/woat/admin/assets/

# 权限检查
[ ] 文件所有者：www-data:www-data
[ ] 文件权限：644
[ ] 目录权限：755
```

### 2. Nginx 检查

```bash
# 配置语法检查
sudo nginx -t

# 检查监听端口
sudo netstat -tlnp | grep nginx

# 检查进程状态
sudo systemctl status nginx
```

### 3. 网络检查

```bash
# 检查 Portal
curl -I https://yourdomain.com/

# 检查 Admin
curl -I https://yourdomain.com/cm/

# 检查 API
curl -I https://yourdomain.com/api/health

# 检查 WebSocket
wscat -c wss://yourdomain.com/ws
```

### 4. 功能检查

#### 访问测试

- [ ] 访问 `https://yourdomain.com/login` 显示登录页
- [ ] 登录成功后跳转到 `https://yourdomain.com/cm/dashboard`
- [ ] Admin 页面正常显示，无 404 错误
- [ ] 刷新页面，路由正常工作

#### 认证测试

- [ ] 登录功能正常
- [ ] 登出后跳转到登录页
- [ ] 未登录访问 Admin 自动跳转登录页
- [ ] 已登录访问登录页自动跳转 Admin

#### API 测试

- [ ] API 请求正常返回数据
- [ ] Cookie 正确设置和传递
- [ ] WebSocket 连接成功
- [ ] 实时数据推送正常

#### 资源加载

- [ ] JavaScript 文件正常加载
- [ ] CSS 文件正常加载
- [ ] 图片资源正常显示
- [ ] 3D 模型正常加载

### 5. 性能检查

```bash
# 使用 Chrome DevTools
# 1. 打开 Network 面板
# 2. 刷新页面
# 3. 检查：
[ ] 首屏加载时间 < 3s
[ ] JavaScript 大小 < 500KB（gzip后）
[ ] CSS 大小 < 100KB（gzip后）
[ ] 资源并行加载
[ ] 静态资源使用缓存
```

## 常见问题

### 1. 页面 404 错误

**问题**: 刷新页面或直接访问子路由返回 404

**原因**: Nginx 未正确配置 SPA 路由

**解决**:

```nginx
# 确保有 try_files 配置
location / {
    try_files $uri $uri/ /index.html;
}

location ^~ /cm/ {
    try_files $uri $uri/ /cm/index.html;
}
```

### 2. 静态资源 404

**问题**: JavaScript、CSS、图片等资源加载失败

**原因**: 
- Vite base 配置不正确
- Nginx alias 路径配置错误

**解决**:

```typescript
// Admin vite.config.ts
export default defineConfig({
  base: '/cm/',  // 必须以斜杠结尾
})
```

```nginx
# Nginx 配置
location ^~ /cm/ {
    alias /var/www/woat/admin/;  # 必须以斜杠结尾
}
```

### 3. API 请求失败

**问题**: 前端请求 API 返回 404 或 CORS 错误

**原因**:
- Nginx 反向代理配置错误
- 后端服务未启动

**解决**:

```bash
# 1. 检查后端服务
curl http://backend:8080/api/health

# 2. 检查 Nginx 代理配置
location /api {
    proxy_pass http://backend:8080/api;
    # 注意：proxy_pass 末尾是否有斜杠会影响路径拼接
}
```

### 4. Cookie 未共享

**问题**: Portal 登录后，Admin 仍需要登录

**原因**:
- Cookie Domain 配置错误
- Cookie Path 配置错误
- Nginx 未正确传递 Cookie

**解决**:

```nginx
# Nginx 配置
location /api {
    proxy_pass http://backend:8080/api;
    proxy_pass_request_headers on;
    proxy_set_header Cookie $http_cookie;
}
```

后端设置 Cookie：

```http
Set-Cookie: access_token=xxx; 
    Path=/; 
    Domain=.example.com;
    HttpOnly; 
    Secure;
```

### 5. WebSocket 连接失败

**问题**: 实时数据无法推送

**原因**: Nginx 未正确配置 WebSocket 升级

**解决**:

```nginx
location /ws {
    proxy_pass http://backend:8080/ws;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}
```

## 更新部署

### 滚动更新

```bash
# 1. 构建新版本
yarn build

# 2. 备份当前版本
sudo cp -r /var/www/woat /var/www/woat.backup

# 3. 上传新版本
rsync -avz apps/portal/dist/ user@server:/var/www/woat/portal.new/
rsync -avz apps/admin/dist/ user@server:/var/www/woat/admin.new/

# 4. 原子替换
sudo mv /var/www/woat/portal /var/www/woat/portal.old
sudo mv /var/www/woat/portal.new /var/www/woat/portal
sudo mv /var/www/woat/admin /var/www/woat/admin.old
sudo mv /var/www/woat/admin.new /var/www/woat/admin

# 5. 重启 Nginx（可选）
sudo systemctl reload nginx

# 6. 验证部署
curl -I https://yourdomain.com/

# 7. 确认无问题后删除备份
sudo rm -rf /var/www/woat.backup
sudo rm -rf /var/www/woat/*.old
```

## 监控和日志

### 日志查看

```bash
# Nginx 访问日志
sudo tail -f /var/log/nginx/woat-access.log

# Nginx 错误日志
sudo tail -f /var/log/nginx/woat-error.log

# 查看特定时间段的日志
sudo awk '/2024-01-01 12:00/,/2024-01-01 13:00/' /var/log/nginx/woat-access.log
```

### 性能监控

```bash
# 查看 Nginx 连接状态
sudo nginx -V 2>&1 | grep -o with-http_stub_status_module
# 如果输出包含 http_stub_status_module，则支持状态监控

# 添加到 Nginx 配置
location /nginx_status {
    stub_status on;
    access_log off;
    allow 127.0.0.1;
    deny all;
}

# 查看状态
curl http://localhost/nginx_status
```

## 安全加固

### 1. SSL/TLS 配置

```nginx
# 使用 Mozilla SSL Configuration Generator
# https://ssl-config.mozilla.org/

ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:...';
ssl_prefer_server_ciphers off;

# HSTS
add_header Strict-Transport-Security "max-age=63072000" always;
```

### 2. 安全头部

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Content-Security-Policy "default-src 'self' https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';" always;
```

### 3. 限流配置

```nginx
# 限制请求频率
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

location /api {
    limit_req zone=api_limit burst=20 nodelay;
    # ...其他配置
}
```

## 总结

完整的部署流程：

1. ✅ 配置环境变量
2. ✅ 构建生产版本
3. ✅ 上传到服务器
4. ✅ 配置 Nginx
5. ✅ 测试功能
6. ✅ 监控日志

关键要点：

- Admin 应用的 base 路径必须配置为 `/cm/`
- Nginx 的 alias 路径必须以斜杠结尾
- try_files 必须正确配置以支持 SPA 路由
- Cookie 配置必须正确以支持跨应用认证

---

**相关文档**:
- [Nginx 配置详解](./nginx-config.md)
- [跨应用部署指南](./cross-app-deployment.md)
- [环境变量配置](../../env/README.md)

