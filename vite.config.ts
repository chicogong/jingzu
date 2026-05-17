import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 部署到 GitHub Pages 项目站点(chicogong.github.io/jingzu/)时,
// 构建产物的资源路径需带仓库名前缀;本地开发与预览仍用根路径。
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/jingzu/' : '/',
  plugins: [react()],
  server: {
    port: 5180,
    open: true,
  },
}))
