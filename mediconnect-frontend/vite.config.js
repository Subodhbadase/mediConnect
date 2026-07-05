import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
      '/socket.io': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        ws: true,
        secure: false,
        configure: (proxy) => {
          // Suppress the ECONNABORTED socket errors — they are harmless
          proxy.on('error', (err, req, res) => {
            if (err.code === 'ECONNABORTED' || err.code === 'ECONNRESET') {
              return // ignore — normal socket disconnect
            }
            console.error('Proxy error:', err.message)
          })
          proxy.on('proxyReqWsError', (err) => {
            if (err.code === 'ECONNABORTED' || err.code === 'ECONNRESET') {
              return // ignore
            }
          })
        },
      },
    },
  },
})
