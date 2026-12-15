import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // Three.js is about 500 kB on its own; it loads only when someone opens Fun.
    chunkSizeWarningLimit: 700,
  },
});
