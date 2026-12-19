import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The harness is a separate Vite root. Its output never touches the extension
// bundle (`../dist`) and the popup build never reads `dev/`.
export default defineConfig({
  plugins: [react()],
  root: __dirname,
  base: './',
  server: {
    // Preferred port only: if something else holds it, Vite moves to the next
    // free port and prints the URL. Read the URL from the startup line rather
    // than assuming 5174.
    port: 5174,
  },
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: { harness: path.resolve(__dirname, 'index.html') },
    },
  },
});
