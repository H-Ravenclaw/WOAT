# WOAT/env/.env:

# 统一 IoT WebSocket 配置
VITE_IOT_WS_URL=wss://cmiots.cn/ws/iot/realtime
# 或者分别配置
VITE_IOT_WS_STATUS_URL=wss://cmiots.cn/ws/iot/realtime
VITE_IOT_WS_REALTIME_URL=wss://cmiots.cn/ws/iot/realtime

# API Configuration
VITE_API_TIMEOUT=10000

# Authentication
VITE_LOGIN_URL=/login
VITE_TOKEN_KEY=access_token

# Application
VITE_APP_TITLE=气象数据监测云平台
VITE_APP_VERSION=1.0.0

# Third-party Services (optional)
VITE_SENTRY_DSN=
VITE_ANALYTICS_ID=

# -------------------------------------------------------------

# WOAT/env/.env.development:

# API Configuration
# Use proxy to avoid CORS issues in development
VITE_API_BASE_URL=/api

# API Proxy Target for development - points to backend API server
VITE_API_PROXY_TARGET=https://cmiots.cn

# Admin application URL for development cross-app redirects
VITE_ADMIN_URL_DEV=http://localhost:5173

VITE_ENABLE_MSW=false
VITE_DEV_TOOLS=true
VITE_AUTH_VALIDATE_ON_BOOT=true

# Cross-app redirect targets
# Prod base path fallback (dev file kept for symmetry; not used in dev)
VITE_ADMIN_BASE_PATH=/cm
# Dev: portal app login URL - should point to login page, not root
VITE_PORTAL_URL_DEV=http://localhost:5174/login

# -------------------------------------------------------------

# WOAT/env/.env.production:

# VITE_API_BASE_URL=http://192.168.0.88:8168/api
VITE_API_BASE_URL=/api

VITE_LOGIN_URL=/login

VITE_ENABLE_MSW=false

VITE_DEV_TOOLS=false
VITE_MOCK_API=false
VITE_AUTH_VALIDATE_ON_BOOT=true

# Cross-app redirect target for PROD (admin app base path)
VITE_ADMIN_BASE_PATH=/cm