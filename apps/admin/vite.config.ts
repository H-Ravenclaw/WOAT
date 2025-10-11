import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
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
        charset: false,
        // 👈 自动导入全局SASS变量和混入
        additionalData: `
          @import "@/assets/styles/variables.scss";
          @import "@/assets/styles/mixins.scss";
        `,
        // 👈 JavaScript API选项
        api: 'modern-compiler' // 使用现代编译器API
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
