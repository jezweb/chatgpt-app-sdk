import React from 'react';
import ReactDOM from 'react-dom/client';
import PortfolioWidget from './PortfolioWidget';
import '@/index.css';

// Mount React widget to #root
const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <PortfolioWidget />
    </React.StrictMode>
  );
}
