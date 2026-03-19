// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Rimuoviamo mkcert, non serve più
// import mkcert from 'vite-plugin-mkcert'; 

export default defineConfig({
  plugins: [
    react(),
    // Rimosso mkcert()
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      }
    },
    mimeTypes: {
      'text/jsx': ['jsx']  // Explicitly map .jsx
    }
  }
});