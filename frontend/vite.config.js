import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The API port has to match backend/.env (PORT). 5001 is the default there.
const API_TARGET = process.env.VITE_API_TARGET || 'http://localhost:5001';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': API_TARGET,
    },
  },
});
