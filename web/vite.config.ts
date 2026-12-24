import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Relative base './' works identically on root custom domain (https://ielts.204514.xyz/)
// AND GitHub Pages project subpath (https://xdh204514.github.io/ielts-pilot/).
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    minify: 'terser',
    terserOptions: {
      compress: { passes: 2 },
      format: { comments: false },
    },
    chunkSizeWarningLimit: 250,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app-v7-[hash].js',
        chunkFileNames: 'assets/chunk-v7-[hash].js',
        assetFileNames: 'assets/asset-v7-[hash].[ext]',
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom-client') || id.includes('react-dom/client')) {
              return 'vendor-react-client';
            }
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
              return 'vendor-react';
            }
            if (id.includes('dexie')) {
              return 'vendor-dexie';
            }
            if (id.includes('zod') || id.includes('jsonrepair') || id.includes('ts-fsrs')) {
              return 'vendor-core';
            }
          }
          return undefined;
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // I2: Prompt mode prevents skipWaiting from deleting old lazy chunks while an existing tab is open
      registerType: 'prompt',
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
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json}'],
        globIgnores: ['**/404.html'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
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
        // G5: Only cache CORS-enabled audio sources (/api/tts & R2 audio.204514.xyz); NEVER cache opaque Youdao/Baidu!
        runtimeCaching: [
          {
            urlPattern: /\/api\/tts(?:\?.*)?$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ielts-tts-cors-v7',
              expiration: {
                maxEntries: 1500,
                maxAgeSeconds: 60 * 60 * 24 * 90,
                purgeOnQuotaError: true,
              },
              cacheableResponse: {
                statuses: [200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/audio\.204514\.xyz\/.*\.(?:mp3|opus|ogg|m4a|wav)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ielts-r2-cors-audio-v7',
              expiration: {
                maxEntries: 2000,
                maxAgeSeconds: 60 * 60 * 24 * 90,
                purgeOnQuotaError: true,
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
