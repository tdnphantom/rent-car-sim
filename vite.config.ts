import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Vite DevTools is left off on purpose: it asks every new device (like a phone) to be
  // authorised and shows an "Unauthorized" popup until it is.
  plugins: [react(), tailwindcss()],
  server: {
    // Vite always accepts requests by IP address (e.g. 192.168.x.x:5173) and localhost,
    // so only domain names need to be listed here.
    allowedHosts: ['rentcar-game.7skies.my.id'],
    // Auth + cloud saves live in server/index.mjs
    proxy: {
      '/api': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
})
