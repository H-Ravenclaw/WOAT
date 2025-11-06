# 服务器 Nginx 配置说明

## 问题诊断

### 现象
访问 `http://192.168.0.88/dashboard/login` 时：
- 加载的是 **Admin 应用**（`index-BbFcDi7B.js`）
- Admin 检测到 Portal 路径，尝试跳转
- 导致无限重定向循环

### 根本原因
**服务器的 Nginx 配置没有正确处理 `/dashboard/` 路径**，导致所有请求都被匹配到了 Admin 应用的 `location /` 规则。

---

## 正确的 Nginx 配置

### 关键点
1. **Portal 路径必须优先匹配**：使用 `location ^~ /dashboard/` 确保优先级
2. **不要使用 rewrite**：会破坏路径匹配
3. **alias 必须以斜杠结尾**：`/path/to/WOAT/dashboard/`
4. **try_files 返回正确的 index.html**：`/dashboard/index.html`

### 完整配置示例

```nginx
server {
    listen 80;
    server_name 192.168.0.88;  # 你的服务器地址
    
    # 字符集
    charset utf-8;
    
    # ===================================
    # 🔥 Portal 应用 - 必须放在前面，优先匹配
    # ===================================
    location ^~ /dashboard/ {
        # 注意：alias 路径末尾必须有斜杠
        alias /path/to/WOAT/dashboard/;
        index index.html;
        
        # SPA 路由支持：所有 404 返回 index.html
        try_files $uri $uri/ /dashboard/index.html;
        
        # 静态资源缓存
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|bin|gltf|hdr|mp4)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # 处理不带斜杠的 /dashboard，重定向到 /dashboard/
    location = /dashboard {
        return 301 /dashboard/;
    }
    
    # ===================================
    # Admin 应用 - 根路径
    # ===================================
    location / {
        # 注意：alias 路径末尾必须有斜杠
        alias /path/to/WOAT/dist/;
        index index.html;
        
        # SPA 路由支持：所有 404 返回 index.html
        try_files $uri $uri/ /index.html;
        
        # 静态资源缓存
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # ===================================
    # API 代理（根据实际后端配置）
    # ===================================
    location /api {
        proxy_pass http://localhost:8080;  # 修改为实际的后端地址
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Cookie 支持
        proxy_set_header Cookie $http_cookie;
        proxy_cookie_domain localhost 192.168.0.88;
        proxy_cookie_path / /;
    }
    
    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;
}
```

---

## 验证配置

### 1. 检查语法
```bash
sudo nginx -t
```

### 2. 重载配置
```bash
sudo nginx -s reload
# 或
sudo systemctl reload nginx
```

### 3. 测试路径
```bash
# 测试 Admin（应返回 Admin 的 index.html）
curl -I http://192.168.0.88/

# 测试 Portal（应返回 Portal 的 index.html）
curl -I http://192.168.0.88/dashboard/

# 测试 Portal 登录页（应返回 Portal 的 index.html）
curl -I http://192.168.0.88/dashboard/login
```

### 4. 检查返回内容
```bash
# 检查 Admin 的 index.html
curl http://192.168.0.88/ | grep -o '<title>.*</title>'
# 应该输出 Admin 的标题

# 检查 Portal 的 index.html
curl http://192.168.0.88/dashboard/ | grep -o '<title>.*</title>'
# 应该输出 Portal 的标题
```

---

## 常见错误配置

### ❌ 错误 1：使用 rewrite 破坏路径
```nginx
location /dashboard {
    alias /path/to/WOAT/dashboard/;
    rewrite ^/dashboard(/.*)$ $1 break;  # ❌ 这会导致路径匹配失败
    try_files $uri $uri/ /dashboard/index.html;
}
```

**结果**：`/dashboard/login` 被 rewrite 成 `/login`，然后匹配到 `location /` 规则，返回 Admin 的 index.html

### ❌ 错误 2：location 优先级不够
```nginx
location /dashboard {  # ❌ 没有 ^~ 前缀
    alias /path/to/WOAT/dashboard/;
}

location / {
    alias /path/to/WOAT/dist/;
}
```

**结果**：某些情况下 `/` 规则优先级更高，导致 Portal 路径被 Admin 处理

### ❌ 错误 3：alias 路径没有斜杠
```nginx
location ^~ /dashboard/ {
    alias /path/to/WOAT/dashboard;  # ❌ 末尾缺少斜杠
    try_files $uri $uri/ /dashboard/index.html;
}
```

**结果**：Nginx 路径拼接错误，可能导致 404 或返回错误文件

### ❌ 错误 4：try_files 返回错误的 index.html
```nginx
location ^~ /dashboard/ {
    alias /path/to/WOAT/dashboard/;
    try_files $uri $uri/ /index.html;  # ❌ 应该是 /dashboard/index.html
}
```

**结果**：返回 Admin 的 index.html 而不是 Portal 的

---

## 调试步骤

### 1. 检查当前配置
```bash
# 查看 Nginx 配置文件位置
sudo nginx -V 2>&1 | grep -o 'conf-path=\S*'

# 查看配置内容
sudo cat /etc/nginx/nginx.conf
sudo cat /etc/nginx/sites-enabled/default
sudo cat /etc/nginx/conf.d/*.conf
```

### 2. 检查文件权限
```bash
# 确保 Nginx 用户可以读取文件
sudo ls -la /path/to/WOAT/dist/
sudo ls -la /path/to/WOAT/dashboard/
```

### 3. 查看 Nginx 日志
```bash
# 错误日志
sudo tail -f /var/log/nginx/error.log

# 访问日志
sudo tail -f /var/log/nginx/access.log
```

### 4. 测试具体文件访问
```bash
# Admin 的 index.html
curl -v http://192.168.0.88/index.html

# Portal 的 index.html
curl -v http://192.168.0.88/dashboard/index.html

# Portal 的 JS 文件（检查路径）
curl -I http://192.168.0.88/dashboard/assets/index-xxx.js
```

---

## 修复后的验证清单

- [ ] `curl http://192.168.0.88/` 返回 Admin 的 index.html
- [ ] `curl http://192.168.0.88/dashboard/` 返回 Portal 的 index.html
- [ ] `curl http://192.168.0.88/dashboard/login` 返回 Portal 的 index.html
- [ ] 浏览器访问 `/dashboard/login`，开发者工具显示加载的是 Portal 的 JS 文件（不是 `index-BbFcDi7B.js`）
- [ ] 浏览器访问 `/`，显示未认证用户重定向到 `/dashboard/login`
- [ ] 登录成功后，跳转到 Admin 应用，无 401 错误

---

## 如果问题仍然存在

### 可能原因 1：浏览器缓存
```bash
# 清除浏览器缓存，或使用隐身模式
# Chrome: Ctrl+Shift+Delete
# Firefox: Ctrl+Shift+Delete
```

### 可能原因 2：CDN 或反向代理缓存
如果服务器前面有 CDN 或反向代理，需要清除它们的缓存。

### 可能原因 3：DNS 缓存
```bash
# Windows
ipconfig /flushdns

# macOS
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder

# Linux
sudo systemd-resolve --flush-caches
```

### 可能原因 4：文件部署错误
```bash
# 检查 dist 和 dashboard 目录是否存在正确的文件
ls -la /path/to/WOAT/dist/index.html
ls -la /path/to/WOAT/dashboard/index.html

# 检查 index.html 内容是否正确
head -20 /path/to/WOAT/dist/index.html
head -20 /path/to/WOAT/dashboard/index.html
```

---

## 总结

**核心问题**：Nginx 配置中 Portal 的 `location` 规则没有正确匹配 `/dashboard/` 路径，导致请求被 Admin 的 `location /` 规则处理。

**解决方案**：
1. 使用 `location ^~ /dashboard/` 确保 Portal 路径优先匹配
2. 移除任何 `rewrite` 指令
3. 确保 `alias` 路径以斜杠结尾
4. 确保 `try_files` 返回正确的 index.html

**验证方法**：
```bash
# 应该返回不同的内容
curl http://192.168.0.88/ | head -20
curl http://192.168.0.88/dashboard/ | head -20
```

