import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './', // istalgan hostingda (papka ichida ham) ishlaydi
  build: { outDir: process.env.APK ? 'dist-apk' : 'dist' },
  plugins: [
    react(),
    // Android APK ichida service worker kerak emas: barcha fayllar ilova ichida
    !process.env.APK && VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'MIB TEST PRO',
        short_name: 'MIB TEST',
        description: 'Huquqiy ta’lim va imtihonga tayyorgarlik platformasi',
        lang: 'uz',
        theme_color: '#0b1f3a',
        background_color: '#0b1f3a',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,png}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
});
