import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // One .env at the repo root, shared with server/. Vite only exposes VITE_* vars to the client.
  envDir: '..',
  server: {
    port: 5173,
    proxy: {
      // server/ runs under `wrangler dev` on 3001, the same Worker code as prod.
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
