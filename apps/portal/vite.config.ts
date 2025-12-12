import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import glsl from 'vite-plugin-glsl'

export default defineConfig(({ mode }) => {
  const envDir = path.resolve(__dirname, '../../env')
  const env = loadEnv(mode, envDir, '')
  return {
    // Load env from the monorepo root env directory (shared with admin)
    envDir,
    // Serve static files (including MSW worker) from the monorepo root public directory
    publicDir: path.resolve(__dirname, '../../public'),
    plugins: [react(), glsl()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@r3f': path.resolve(__dirname, 'src/ArcaneKit'),
        '@scenes': path.resolve(__dirname, 'src/ArcaneKit/scenes'),
        '@assets': path.resolve(__dirname, 'src/assets'),
        '@shared': path.resolve(__dirname, '../../packages/shared/src')
      }
    },
    // 🔥 开发环境使用根路径，生产构建再切换到 /dashboard/
    base: mode === 'development' ? '/' : '/dashboard/',
    build: {
      outDir: path.resolve(__dirname, '../../dashboard'),
      emptyOutDir: true,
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
          additionalData: (content: string, filePath: string) => {
            const abstractsPath = filePath.includes('packages/shared/src')
              ? path.relative(path.dirname(filePath), path.resolve(__dirname, '../../packages/shared/src/styles/abstracts')).replace(/\\/g, '/')
              : '@shared/styles/abstracts';
            
            return `
            @use "${abstractsPath}" as *;
            @use "sass:color";
            @use "sass:math";
            @use "sass:map";
            
            // Portal specific variable aliases (for legacy compatibility)
            $font-size-xxl: $font-size-2xl;
            $font-size-3xl: $font-size-3xl;
            $color-blue-light: $primary;
            $gray-50: $gray-3;
            
            // Portal specific theme functions
            @function get-theme-color($theme) {
              @if $theme == 'blue' { @return #1890ff; }
              @if $theme == 'cyan' { @return #13c2c2; }
              @if $theme == 'yellow' { @return #ffce00; }
              @if $theme == 'orange' { @return #d55413; }
              // @if $theme == 'orange' { @return #fa8c16; }
              // @if $theme == 'orange' { @return #f5222d; }
              @if $theme == 'green' { @return #52c41a; }
              @if $theme == 'purple' { @return #722ed1; }
              @return $primary; // fallback
            }
          ` + content;
          },
        },
      },
    },
    server: {
      port: 5174,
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
        '/ws': {
          target: env.VITE_API_PROXY_TARGET,
          changeOrigin: true,
          ws: true,
          rewrite: (p) => p.replace(/^\/ws/, '/ws'),
          cookieDomainRewrite: {
            '*': 'localhost'
          }
        }
      } : undefined,
    }
  }
})
