import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative paths, so the same build works on GitHub Pages (in a sub-folder),
// Vercel and Netlify without changes.
export default defineConfig({
  base: './',
  plugins: [react()],
});
