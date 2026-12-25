import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const apiServer = {
  target: process.env.API_PROXY_TARGET || 'http://localhost:5000',
  changeOrigin: true,
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': apiServer,
      '/uploads': apiServer,
    },
  },
})
