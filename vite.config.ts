import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import path from 'path';

// Vite configuration for ChatGPT Portfolio App
// Documentation: https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    // React plugin with Fast Refresh
    react(),

    // Tailwind CSS v4 plugin
    tailwindcss(),

    // Cloudflare Workers plugin
    // Configuration is read from wrangler.jsonc
    cloudflare({
      // Disable inspector to avoid proxy issues
      experimental: {
        disableDevRegistry: true,
      },
    }),
  ],

  // Path aliases for cleaner imports
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/client': path.resolve(__dirname, './src/client'),
      '@/server': path.resolve(__dirname, './src/server'),
    },
  },

  // Development server configuration
  server: {
    port: 5174,
    strictPort: false,
    // API requests are proxied to the Worker (via Cloudflare plugin)
    // No CORS configuration needed!
  },

  // Build configuration
  build: {
    outDir: 'dist',
    sourcemap: true,
    // Widget bundle configuration will be added in Phase 8 (Content Hashing & Manifest)
    // For now, using default Cloudflare Vite plugin build
  },

  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
});
