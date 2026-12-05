import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
// API_PROXY_TARGET y VITE_USE_POLLING los define docker-compose.yml.
// Corriendo con "yarn dev" en Windows no existen y se usan los valores de siempre.
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: process.env.VITE_USE_POLLING === 'true',
    },
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET ?? 'http://localhost:5016',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
