import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import path from 'node:path';

const rawPort = process.env.PORT;
if (!rawPort) {
  throw new Error('PORT environment variable is required.');
}
const port = Number(rawPort);

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  // Preserve the original design reference at the artifact root.
  root: path.resolve(import.meta.dirname, 'app'),
  publicDir: path.resolve(import.meta.dirname, 'public'),
  server: { port, strictPort: true, host: '0.0.0.0', allowedHosts: true },
  preview: { port, host: '0.0.0.0', allowedHosts: true },
  build: { outDir: path.resolve(import.meta.dirname, 'dist/public'), emptyOutDir: true },
});
