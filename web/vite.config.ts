import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  server: { port: 5174, strictPort: true },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Koin — Controle financeiro',
        short_name: 'Koin',
        description: 'Controle financeiro pessoal',
        theme_color: '#0E7C61',
        background_color: '#0D1512',
        display: 'standalone',
        start_url: '/',
        icons: [
          // Substituir por ícones reais (192x192 e 512x512) na pasta public/ depois.
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})
