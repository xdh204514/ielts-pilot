import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { tryRecoverFromStaleChunk } from './app/lazyWithRetry';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

// I2: Cooldown-guarded auto-reload when a lazy route chunk from an older deployment fails to load
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    if (tryRecoverFromStaleChunk()) {
      event.preventDefault();
    }
  });

  const updateSW = registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        const win = window as unknown as {
          __IELTS_SW_REGISTRATION__?: ServiceWorkerRegistration;
        };
        win.__IELTS_SW_REGISTRATION__ = registration;
      }
    },
    onNeedRefresh() {
      const win = window as unknown as { __IELTS_APPLY_SW_UPDATE__?: () => Promise<void> };
      win.__IELTS_APPLY_SW_UPDATE__ = () => updateSW(true);
      window.dispatchEvent(new CustomEvent('ielts-sw-update-ready'));
    },
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
