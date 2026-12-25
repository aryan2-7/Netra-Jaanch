import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig(({ mode }) => ({
  plugins: [
    // npm run phone: phones only give the camera to https pages
    mode === 'phone' && basicSsl(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Netra Jaanch — नेत्र जाँच',
        short_name: 'Netra Jaanch',
        description: 'Offline-first cataract screening support tool for health workers in Nepal.',
        theme_color: '#003893',
        background_color: '#FDF7EF',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        // Model v2 is ~17.1 MB and ONNX WASM files add ~15 MB (~32 MB total).
        // Keep mjs + webp so MediaPipe/ONNX ES modules and stand-in/3D images work offline.
        maximumFileSizeToCacheInBytes: 40 * 1024 * 1024,
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,webp,woff2,mp3,ogg,onnx,json,wasm,task}'],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
}));
