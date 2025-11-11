import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const enablePWA = (() => {
  const [major, minor, patch] = process.versions.node
    .split('.')
    .map((value) => Number.parseInt(value, 10))
  if (Number.isNaN(major) || Number.isNaN(minor) || Number.isNaN(patch)) {
    return true
  }
  if (major > 20) return true
  if (major < 20) return false
  if (minor > 19) return true
  if (minor < 19) return false
  return patch >= 0
})()

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      disable: !enablePWA,
      registerType: 'autoUpdate',
      minify: false,
      includeAssets: ['icons/app-icon.svg'],
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2,ttf}'],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'polacut-images',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
})
