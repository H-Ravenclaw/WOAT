import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  // 🔥 设置基础路径以匹配 React Router 的 basename
  base: '/cm/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, '../../packages/shared/src')
    }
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
    proxy: {
      '^/api/*': {
        target: 'http://192.168.0.88',
        // target: 'https://cmiots.cn',
        changeOrigin: true,
        secure: true,
      }
    }
  }
})
