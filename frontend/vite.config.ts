import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  server: { proxy: { '/api': 'http://localhost:3000' } },
  plugins: [react(), tailwindcss(),VitePWA({
  registerType: 'autoUpdate',
  manifest: {
    name: 'Orderly - Cafe QR Ordering',
    short_name: 'Orderly',
    description: 'Pesan menu cafe lewat QR meja',
    id: '/',
    start_url: '/',
    display: 'standalone',
    theme_color: '#603a1f',
    background_color: '#f8f3eb',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
  workbox: {
    runtimeCaching: [
      {
        urlPattern: ({ request }) => request.destination === 'image',
        handler: 'CacheFirst',
        options: { cacheName: 'gambar', expiration: { maxEntries: 60 } },
      },
    ],
  },
}),],
})