import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Netra Jaanch — Cataract Screening',
        short_name: 'Netra Jaanch',
        description: 'Offline-first cataract screening support tool for health workers in Nepal.',
        theme_color: '#0F4C5C',
        background_color: '#F8FAFC',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        // Model v2 is ~17.1 MB and ONNX WASM files add ~15 MB (~32 MB total).
        // Keep limit at 40 MB so all model and audio assets cache cleanly for flight mode.
        maximumFileSizeToCacheInBytes: 40 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3,ogg,onnx,json,wasm,task}'],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
});
