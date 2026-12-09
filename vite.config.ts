import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  optimizeDeps: {
    include: ['sl-gnd-dsd-districts']
  },
  build: {
    chunkSizeWarningLimit: 8000,
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code === 'EVAL' || (warning.message && warning.message.includes('eval'))) {
          return;
        }
        warn(warning);
      },
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          // Normalize Windows backslashes so package path matching is exact.
          // Only pin self-contained data/worker libraries; let Vite/Rolldown
          // split React, editor, charts, and route chunks cleanly without
          // hoisting shared helpers into lazy-only vendor chunks.
          const normalized = id.replace(/\\/g, '/');

          if (
            normalized.includes('/node_modules/world-countries/') ||
            normalized.includes('/node_modules/sl-gnd-dsd-districts/')
          ) {
            return 'vendor-geo-data';
          }
          if (normalized.includes('/node_modules/pdfjs-dist/')) {
            return 'vendor-pdf';
          }
        }
      }
    }
  }
})
