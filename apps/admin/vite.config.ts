import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 从仓库根级 env 目录加载环境变量（统一 admin 与 portal）
  const env = loadEnv(mode, resolve(__dirname, '../../env'), '')
  
  return {
    // 使 import.meta.env 从仓库根级 env 目录加载
    envDir: resolve(__dirname, '../../env'),
    // 从仓库根级 public 目录提供静态资源（共享 MSW worker）
    publicDir: resolve(__dirname, '../../public'),
    plugins: [react()],
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
        '@shared': resolve(__dirname, '../../packages/shared/src'),
        '@/components': resolve(__dirname, './src/components'),
        '@/features': resolve(__dirname, './src/features'),
        '@/hooks': resolve(__dirname, './src/hooks'),
        '@/services': resolve(__dirname, './src/services'),
        '@/stores': resolve(__dirname, './src/stores'),
        '@/types': resolve(__dirname, './src/types'),
        '@/utils': resolve(__dirname, './src/utils'),
        '@/config': resolve(__dirname, './src/config'),
        '@/styles': resolve(__dirname, './src/styles'),
      },
    },
    css: {
      modules: {
        localsConvention: 'camelCaseOnly',
        generateScopedName: '[name]__[local]___[hash:base64:5]',
      },
      preprocessorOptions: {
        scss: {
          // Inject shared abstracts once for every SCSS file using modern module system
          additionalData: `@use "@shared/styles/abstracts" as *;`,
        },
      },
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
          cookiePathRewrite: {
            '*': '/'
          }
        },
      } : undefined,
    },
    build: {
      outDir: resolve(__dirname, '../../dist'),
      emptyOutDir: true,
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            antd: ['antd'],
            charts: ['echarts'],
            router: ['react-router-dom'],
          },
        },
      },
    },
  }
})
