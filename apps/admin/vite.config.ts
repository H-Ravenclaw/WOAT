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
        // admin 本地的优先（包含 admin 特有的 mixins 如 slide-in）
        // additionalData: `@use "@/assets/styles/variables" as *; @use "@/assets/styles/mixins" as *;`,
        additionalData: `@use "@woat/shared/styles/abstracts" as *;`,
        // 👈 使用现代编译器 API
        api: 'modern-compiler'
      }
    }
  },
  server: {
    port: 5173,
    proxy: {
      '^/api/*': {
        target: 'https://cmiots.cn',
        changeOrigin: true,
        secure: true,
      }
    }
  }
})
