import './title-bar.css';
import { watchForUpdates } from './lib/updates.ts';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.tsx';
import './styles.css';

const root = document.querySelector('#root');
if (root) {
  createRoot(root).render(<App />);
}
if (import.meta.env.PROD) {
  watchForUpdates(new URL(import.meta.url).pathname, () => {
    location.reload();
  });
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js'));
}
