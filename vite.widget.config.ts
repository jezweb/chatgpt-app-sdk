import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

// Vite configuration for widget bundle
// This builds the widget as a standalone app bundle for ChatGPT sandboxes
export default defineConfig({
  mode: 'production',

  // Replace process.env.NODE_ENV at build time to avoid runtime errors in browser
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },

  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/client': path.resolve(__dirname, './src/client'),
    },
  },

  build: {
    target: 'esnext', // Modern browsers (ChatGPT uses modern Chrome/Safari)
    minify: 'esbuild', // Enable minification for smaller bundle size
    outDir: 'dist/client/widgets', // Output to client directory so Cloudflare static assets can serve it
    emptyOutDir: true, // Clean widgets directory before build

    rollupOptions: {
      input: path.resolve(__dirname, 'src/widgets/portfolio-entry.tsx'),
      output: {
        // Output single JS file with CSS extracted separately
        entryFileNames: 'portfolio.js',
        chunkFileNames: '[name].js',
        assetFileNames: (assetInfo) => {
          // Name CSS file to match what MCP server expects
          if (assetInfo.name?.endsWith('.css')) {
            return 'chatgpt-app-sdk.css';
          }
          return '[name].[ext]';
        },
      },
    },
    sourcemap: true,
  },
});
