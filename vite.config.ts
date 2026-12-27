import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // Relative base makes the production build work seamlessly on GitHub Pages subpaths
  // (e.g. https://<user>.github.io/smart-resume-analyzer/) as well as root domains.
  base: mode === 'production' ? './' : '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
}));
