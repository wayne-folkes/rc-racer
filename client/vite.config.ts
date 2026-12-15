import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    // Listen on all network interfaces so phones and other machines on the
    // local network can open the dev server.
    host: true,
  },
  build: {
    // Three.js alone is ~600 kB minified; that's expected for this app.
    chunkSizeWarningLimit: 1000,
  },
});
