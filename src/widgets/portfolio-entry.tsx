/**
 * Portfolio Widget Entry Point
 * This file is the entry point for the standalone widget bundle
 * that gets loaded in ChatGPT sandboxes
 */

import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import PortfolioWidget from './PortfolioWidget';
import '@/index.css'; // Include all Tailwind styles

// Simple theme detection for ChatGPT sandbox (no localStorage access)
function SandboxThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    try {
      const root = window.document.documentElement;
      root.classList.remove('light', 'dark');

      // Detect system theme preference
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';

      root.classList.add(systemTheme);
    } catch (error) {
      console.warn('[PortfolioWidget] Theme detection failed:', error);
    }
  }, []);

  return <>{children}</>;
}

// Render widget into #root element
const root = document.getElementById('root');
if (root) {
  console.log('[PortfolioWidget] Initializing widget entry...');
  createRoot(root).render(
    <React.StrictMode>
      <SandboxThemeProvider>
        <PortfolioWidget />
      </SandboxThemeProvider>
    </React.StrictMode>
  );
} else {
  console.error('[PortfolioWidget] Root element not found!');
}
