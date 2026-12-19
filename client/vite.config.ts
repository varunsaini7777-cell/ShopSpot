import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    preserveSymlinks: true,
  },
  server: {
    host: 'localhost',
    proxy: { '/api': process.env.API_TARGET || 'http://127.0.0.1:5003' },
    port: 5173,
  },
});
