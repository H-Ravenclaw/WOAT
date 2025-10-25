import {resolve} from 'path'
import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
// https://github.com/vuejs/jsx-next#syntax
import vueJsx from '@vitejs/plugin-vue-jsx'
import VueSetupExtend from 'vite-plugin-vue-setup-extend-plus'

// https://vitejs.dev/config/
export default defineConfig((env)=>{
  return {
    base: "/cm/", // 恢复 /cm/ 路径，Nginx 监听此路径跳转到 demo
    plugins: [
      vue(),
      vueJsx(),
      VueSetupExtend(),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, './src'),
        '@msn': resolve(__dirname, './src/views')
      }
    },
    server: {
      port: 5176,
      host: true,
      // 🔥 独立项目直接写死代理目标
      proxy: {
        '/api': {
          target: "http://192.168.0.88",
          // target: "https://cmiots.cn",
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api/, '/api'),
          cookieDomainRewrite: {
            '*': 'localhost'
          },
          cookiePathRewrite: {
            '*': '/'
          }
        },
      }
    },
    optimizeDeps: {
      include: [],
    },
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, "index.html"),
          le5le_plugin: resolve(__dirname, "src/plugin/le5le/le5le_plugin.js"),
          common_plugin: resolve(__dirname, "src/plugin/common/common_plugin.js")
        },
        // external: ['ant-design-vue'],
        output: {
          entryFileNames: (msn) => {
            if(msn.name.indexOf("_plugin") > 0) {
              let name = msn.name.replace("_plugin", "");
              return `assets/plugin/${name}.js`
            } else {
              return "assets/[name]-[hash].js"
            }
          }
        }
      },
      sourcemap: false,
      cssCodeSplit: true
    }
  }
})
