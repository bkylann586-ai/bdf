import { createRoot, hydrateRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App, { preloadRouteComponent } from './App.tsx';
import { getCurrentPath, getPathLanguage } from './lib/router';
import { preloadLocale } from './lib/i18n';
import { notifySwUpdateAvailable } from './lib/pwa';
import './index.css';

let userApprovedRefresh = false;
let swScheduled = false;

function scheduleServiceWorkerRegistration() {
  if (swScheduled || typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  swScheduled = true;

  const register = () => {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        notifySwUpdateAvailable(async () => {
          userApprovedRefresh = true;
          await updateSW(true);
        });
      },
      onNeedReload() {
        if (userApprovedRefresh) {
          window.location.reload();
        }
      },
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          // Periodically check for updated SW bundles (every 60 minutes)
          setInterval(() => {
            registration.update().catch(() => {});
          }, 60 * 60 * 1000);
        }
      },
    });
  };

  const triggerAfterPaint = () => {
    const ric = (
      window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
      }
    ).requestIdleCallback;
    if (typeof ric === 'function') {
      ric(register, { timeout: 1500 });
    } else {
      globalThis.setTimeout(register, 400);
    }
  };

  if (document.readyState === 'complete') {
    triggerAfterPaint();
  } else {
    window.addEventListener('load', triggerAfterPaint, { once: true });
  }
}

async function mountApp() {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;

  const ssrRoute = rootEl.getAttribute('data-ssr-route');
  const currentPath = getCurrentPath();

  const pathLang = getPathLanguage(currentPath);
  if (pathLang !== 'en') {
    await preloadLocale(pathLang);
  }

  if (ssrRoute && ssrRoute === currentPath && rootEl.firstElementChild !== null) {
    await preloadRouteComponent(currentPath);
    hydrateRoot(rootEl, <App />);
  } else {
    rootEl.innerHTML = '';
    createRoot(rootEl).render(<App />);
  }

  scheduleServiceWorkerRegistration();
}

void mountApp();
