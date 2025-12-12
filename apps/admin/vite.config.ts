import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => {
  // 加载环境变量
  const envDir = path.resolve(__dirname, '../../env')
  const env = loadEnv(mode, envDir, '')

  // 验证必需的环境变量
  if (mode === 'development' && !env.VITE_API_PROXY_TARGET) {
    throw new Error('❌ VITE_API_PROXY_TARGET 环境变量未配置')
  }

  return {
    // 从 monorepo 的 env 目录加载环境变量（与 portal 共享）
    envDir,
    // 🔥 设置基础路径为根路径（匹配 Nginx 配置）
    base: '/',
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@shared': path.resolve(__dirname, '../../packages/shared/src')
      }
    },
    build: {
      // 将 Admin 输出到仓库根目录下的 dist 目录
      outDir: path.resolve(__dirname, '../../dist'),
      emptyOutDir: true
    },
    css: {
      preprocessorOptions: {
        scss: {
          // 👈 自动导入全局 SASS 变量、函数和混入
          additionalData: (content: string, filePath: string) => {
            const abstractsPath = filePath.includes('packages/shared/src')
              ? path.relative(path.dirname(filePath), path.resolve(__dirname, '../../packages/shared/src/styles/abstracts')).replace(/\\/g, '/')
              : '@woat/shared/styles/abstracts';
            
            return `
            @use "${abstractsPath}" as *;
            @use "sass:color";
            @use "sass:math";
            @use "sass:map";
          ` + content;
          },
          // 👈 使用现代编译器 API
          api: 'modern-compiler'
        }
      }
    },
    server: {
      port: 5173,
      host: true,
      proxy: env.VITE_API_PROXY_TARGET ? {
        '/api': {
          target: env.VITE_API_PROXY_TARGET,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api/, '/api'),
          cookieDomainRewrite: {
            '*': 'localhost'
          },
          secure: false,
          configure: (proxy, _options) => {
            proxy.on('proxyReq', (proxyReq, req, _res) => {
              console.log(`[Admin Proxy] ${req.method} ${req.url} -> ${env.VITE_API_PROXY_TARGET}${req.url}`)
            })
          }
        },
        '/ws': {
          target: env.VITE_API_PROXY_TARGET,
          changeOrigin: true,
          ws: true,
          rewrite: (p) => p.replace(/^\/ws/, '/ws'),
          cookieDomainRewrite: {
            '*': 'localhost'
          }
        }
      } : undefined
    }
  }
})
