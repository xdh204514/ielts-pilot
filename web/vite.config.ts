import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Relative base './' works identically on root custom domain (https://ielts.204514.xyz/)
// AND GitHub Pages project subpath (https://xdh204514.github.io/ielts-pilot/).
export default defineConfig({
  base: './',
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Single atomic app bundle with versioned prefix prevents partial chunk skew
        // and bypasses any poisoned historical chunk URLs in browser/edge HTTP caches.
        entryFileNames: 'assets/app-v61-[hash].js',
        chunkFileNames: 'assets/chunk-v61-[hash].js',
        assetFileNames: 'assets/asset-v61-[hash].[ext]',
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeManifestIcons: false,
      manifest: {
        name: 'IELTS Pilot — 雅思领航舱',
        short_name: 'IELTS Pilot',
        description: '离线优先六阶互动带教与四科全真雅思实战系统',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0b1120',
        theme_color: '#2563eb',
        icons: [
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        // Deduplicated precache glob (do not duplicate in includeAssets)
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json}'],
        globIgnores: ['**/404.html'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: 'index.html',
        // Never intercept static asset, pack JSON, or SW script requests with index.html!
        navigateFallbackDenylist: [
          /\/api\//,
          /\/assets\//,
          /\/packs\//,
          /\/icons\//,
          /\/sw\.js$/,
          /\/registerSW\.js$/,
          /\/workbox-.*\.js$/,
          /\.[a-z0-9]{2,5}(?:\?.*)?$/i,
        ],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/audio\.204514\.xyz\/.*\.(?:mp3|opus|ogg|m4a|wav)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ielts-cors-audio-v1',
              expiration: {
                maxEntries: 2000,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: {
                statuses: [200],
              },
            },
          },
        ],
      },
    }),
  ],
});
