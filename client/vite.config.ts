import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development, /api requests go to the Express server, so the
    // frontend and API share an origin and the auth cookie just works.
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
