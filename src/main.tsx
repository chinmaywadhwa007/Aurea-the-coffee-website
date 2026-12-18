import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';

// Auto-reload once if a returning tab requests a stale lazy-loaded chunk after a new deploy
const RELOAD_KEY = 'aurea-chunk-reload-attempted';
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    if (!window.sessionStorage.getItem(RELOAD_KEY)) {
      window.sessionStorage.setItem(RELOAD_KEY, '1');
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

// Clear the guard once the app boots cleanly
try {
  window.sessionStorage.removeItem(RELOAD_KEY);
} catch {
  // Ignore storage restrictions
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
