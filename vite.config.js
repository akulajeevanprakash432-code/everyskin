import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // All /api requests from the browser are proxied to the backend server
      // The browser never knows the backend URL or the API key
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})
