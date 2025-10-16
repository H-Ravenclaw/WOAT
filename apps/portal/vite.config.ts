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
        '@assets': path.resolve(__dirname, 'src/assets')
      }
    },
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
          additionalData: `
            @use "@woat/shared/styles/abstracts" as *;
            @use "sass:color";
            @use "sass:math";
            
            // Portal specific variable aliases (for legacy compatibility)
            $font-size-xxl: $font-size-2xl;
            $font-size-xxxl: $font-size-3xl;
            $color-blue-light: $primary;
            $gray-50: $gray-3;
            
            // Portal specific theme functions
            @function get-theme-color($theme) {
              @if $theme == 'blue' { @return #1890ff; }
              @if $theme == 'cyan' { @return #13c2c2; }
              @if $theme == 'orange' { @return #fa8c16; }
              @if $theme == 'red' { @return #f5222d; }
              @if $theme == 'green' { @return #52c41a; }
              @if $theme == 'purple' { @return #722ed1; }
              @return $primary; // fallback
            }
            
            // Portal specific utility functions
            @function px2rem($px) {
              @return math.div($px, 16) * 1rem;
            }
          `,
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
      } : undefined,
    }
  }
})
