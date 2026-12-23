import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // The browser sees one address, so the login cookie works without CORS.
    proxy: { '/api': 'http://127.0.0.1:5000' },
  },
});
