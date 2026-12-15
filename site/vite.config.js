import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GEO Manager's public website (port 5174). The app itself lives in ../client (port 5173).
// The website's words come from the API, so /api is forwarded to Express on port 4000.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:4000' },
  },
});
