import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Post-build: fix asset paths in index.html to be relative
function fixAssetPaths() {
  return {
    name: 'fix-asset-paths',
    closeBundle() {
      const htmlPath = path.resolve(__dirname, 'dist/index.html');
      if (fs.existsSync(htmlPath)) {
        let html = fs.readFileSync(htmlPath, 'utf-8');
        // Replace absolute /assets/ with relative ./assets/
        html = html.replace(/src="\/assets\//g, 'src="./assets/');
        html = html.replace(/href="\/assets\//g, 'href="./assets/');
        fs.writeFileSync(htmlPath, html);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), fixAssetPaths()],
  root: __dirname,
  // Relative asset URLs are mandatory: a chrome-extension:// page cannot load
  // /assets/*. This also applies to url() references inside the built CSS.
  base: './',
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});