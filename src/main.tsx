import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './styles/global.css';

// PWA service worker registration with explicit update flow.
// When a new version is available, we dispatch an event the UI can listen to.
const updateSW = registerSW({
  onNeedRefresh() {
    window.dispatchEvent(new CustomEvent('pwa:need-refresh', { detail: { updateSW } }));
  },
  onOfflineReady() {
    window.dispatchEvent(new CustomEvent('pwa:offline-ready'));
  },
});

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('No se encontró el elemento root');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
