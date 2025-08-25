import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import glsl from 'vite-plugin-glsl'

export default defineConfig({
  publicDir: "assets/",
  plugins: [react(), glsl()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@r3f': path.resolve(__dirname, 'src/ArcaneKit'),
      '@scenes': path.resolve(__dirname, 'src/ArcaneKit/scenes'),
      '@assets': path.resolve(__dirname, 'src/assets')
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom']
        }
      }
    }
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
    port: 5174,
    host: true
  }
})

