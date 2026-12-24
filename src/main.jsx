import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.installPrompt = e;
  window.dispatchEvent(new Event('install-ready'));
});

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);

// Yangi versiya yuklab olinsa, bosh sahifada turgan bo‘lsa darhol qo‘llanadi.
if (navigator.serviceWorker?.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (['', '#/'].includes(window.location.hash)) window.location.reload();
  });
}
