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
    cloudflare({
      worker: {
        main: './src/server/index.ts',
        // Bindings will be configured after D1 database is created
      }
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
    port: 5173,
    strictPort: true,
    // API requests are proxied to the Worker (via Cloudflare plugin)
    // No CORS configuration needed!
  },

  // Build configuration
  build: {
    outDir: 'dist',
    sourcemap: true,
    // Code splitting for optimal loading
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for better caching
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': [
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-label',
            '@radix-ui/react-separator',
            '@radix-ui/react-slot'
          ],
        },
      },
    },
  },

  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
});
