import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GEO Manager's public website. The app itself lives in ../client (port 5173).
export default defineConfig({
  plugins: [react()],
});
