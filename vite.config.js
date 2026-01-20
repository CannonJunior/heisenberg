import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3556,
    open: false
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    minify: false,
    cssMinify: false
  }
});
