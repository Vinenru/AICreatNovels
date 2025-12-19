import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    host: true,
    port: 3001,  // 修改前端开发服务器端口以避免与后端冲突
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'http://localhost:3000',  // 后端服务URL
        changeOrigin: true,
        rewrite: (path) => path  // 不改变路径，让后端处理完整的/api路径
      }
    }
  }
})