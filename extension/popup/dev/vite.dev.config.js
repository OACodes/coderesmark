import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The harness is a separate Vite root. Its output never touches the extension
// bundle (`../dist`) and the popup build never reads `dev/`.
export default defineConfig({
  plugins: [react()],
  root: __dirname,
  base: './',
  server: {
    port: 5174,
    strictPort: true,
  },
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: { harness: path.resolve(__dirname, 'index.html') },
    },
  },
});
