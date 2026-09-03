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
      // Gera os ícones (192, 512, maskable, apple-touch, favicon) a partir do SVG
      // da marca, em tempo de build — sem PNGs versionados no repo.
      pwaAssets: {
        image: 'public/favicon.svg',
      },
      manifest: {
        name: 'Koin — Controle financeiro',
        short_name: 'Koin',
        description: 'Controle financeiro pessoal',
        theme_color: '#0e9e74',
        background_color: '#0e1311',
        display: 'standalone',
        start_url: '/',
        lang: 'pt-BR',
      },
    }),
  ],
})
