import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// V3.2 Iron Rule:
// Relative base './' works identically on root custom domain (https://ielts.204514.xyz/)
// AND GitHub Pages project subpath (https://xdh204514.github.io/ielts-pilot/).
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          storage_fsrs: ['dexie', 'dexie-react-hooks', 'ts-fsrs'],
          schema_repair: ['zod', 'jsonrepair'],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icons/icon.svg',
        'packs/starter_public.json',
        'packs/reading_vocab_core.json',
        'packs/curriculum_v5.json',
      ],
      manifest: {
        name: 'IELTS Pilot — 雅思领航舱',
        short_name: 'IELTS Pilot',
        description: '离线优先四科全闭环雅思实战舱 (FSRS + 语境盲打 + 阅读TFNG + 听说写实战)',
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
        // Precache App Shell + starter_public.json for <50ms instant offline boot
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // Prevent NetworkFirst navigation hangs during DNS/TCP slowdowns
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            // Only cache CORS-enabled status:200 audio (e.g. Cloudflare R2 audio.204514.xyz).
            // NEVER cache status:0 opaque responses to avoid the ~7MB/entry quota bomb!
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
