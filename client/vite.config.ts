import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // One .env at the repo root, shared with server/. Vite only exposes VITE_* vars to the client.
  envDir: '..',
  server: {
    port: 5173,
    // Discord loads the Activity through a cloudflared tunnel.
    allowedHosts: ['.trycloudflare.com'],
    hmr: { clientPort: 443 },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
