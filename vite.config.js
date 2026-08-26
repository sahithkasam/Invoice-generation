import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base only needs to change for the GitHub Pages build - local dev stays at /
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/Invoice-generation/' : '/',
  server: {
    port: 5500,
  },
}));
