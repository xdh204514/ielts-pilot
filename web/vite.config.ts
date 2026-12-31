import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

function resolveAppVersion(): string {
  try {
    const pkgPath = path.resolve(__dirname, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8')) as { version?: string };
    return pkg.version || '7.2.2';
  } catch {
    return '7.2.2';
  }
}

function resolveGitShortHash(): string {
  const envSha = process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || '';
  if (envSha && envSha.length >= 7) {
    return envSha.slice(0, 7);
  }
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'local';
  }
}

function resolveBeijingBuildTime(): string {
  try {
    const parts = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
    return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`;
  } catch {
    return new Date().toISOString().slice(0, 16).replace('T', ' ');
  }
}

// Relative base './' works identically on root custom domain (https://ielts.204514.xyz/)
// AND GitHub Pages project subpath (https://xdh204514.github.io/ielts-pilot/).
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(resolveAppVersion()),
    __APP_GIT_HASH__: JSON.stringify(resolveGitShortHash()),
    __APP_BUILD_TIME__: JSON.stringify(resolveBeijingBuildTime()),
  },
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
        entryFileNames: 'assets/app-v8-[hash].js',
        chunkFileNames: 'assets/chunk-v8-[hash].js',
        assetFileNames: 'assets/asset-v8-[hash].[ext]',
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
            if (id.includes('harper.js')) {
              return 'vendor-harper';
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
        name: 'English Pilot — 领航英语',
        short_name: 'English Pilot',
        description: '离线优先的多标尺英语底座与实战训练平台（雅思 / 四六级 / 综合实用）',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#F8F7F4',
        theme_color: '#1E3A5F',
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
        // Keep atomic precache ultra-lean (app shell + V8 manifest);
        // large data/dictionary/vocabulary packs use StaleWhileRevalidate runtimeCaching below!
        globPatterns: [
          '**/*.{js,css,html,svg,png,ico,woff2,webmanifest}',
          'packs/v8/manifest.json',
          'packs/v8/course_catalog_index.json',
        ],
        globIgnores: ['**/404.html', '**/wasm/**', '**/audio/**'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [
          /\/api\//,
          /\/assets\//,
          /\/packs\//,
          /\/audio\//,
          /\/wasm\//,
          /\/icons\//,
          /\/sw\.js$/,
          /\/registerSW\.js$/,
          /\/workbox-.*\.js$/,
          /\.[a-z0-9]{2,5}(?:\?.*)?$/i,
        ],
        // G5 + V7.1: Cache local pre-generated audio sprites, on-demand Harper WASM & CORS-enabled audio sources; NEVER cache opaque Youdao/Baidu!
        runtimeCaching: [
          {
            urlPattern: /\/packs\/.*\.json(?:\?.*)?$/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'ielts-data-packs-v8-2',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 64,
                maxAgeSeconds: 60 * 60 * 24 * 90,
                purgeOnQuotaError: true,
              },
              cacheableResponse: {
                statuses: [200],
              },
            },
          },
          {
            urlPattern: /\/wasm\/.*\.wasm$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ielts-harper-wasm-v7',
              expiration: {
                maxEntries: 4,
                maxAgeSeconds: 60 * 60 * 24 * 180,
                purgeOnQuotaError: true,
              },
              cacheableResponse: {
                statuses: [200],
              },
            },
          },
          {
            urlPattern: /\/audio\/.*\.(?:mp3|opus|json)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ielts-local-sprites-v7',
              rangeRequests: true,
              expiration: {
                maxEntries: 500,
                maxAgeSeconds: 60 * 60 * 24 * 180,
                purgeOnQuotaError: true,
              },
              cacheableResponse: {
                statuses: [200],
              },
            },
          },
          {
            urlPattern: /^(?:https:\/\/ielts\.204514\.xyz)?\/api\/tts(?:\?.*)?$/i,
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
            urlPattern: /^https:\/\/audio\.204514\.xyz\/.*\.json$/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'ielts-r2-cors-json-v7',
              expiration: {
                maxEntries: 16,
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
              rangeRequests: true,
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
