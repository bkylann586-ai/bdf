import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

interface PrecacheManifestItem {
  url: string;
  revision: string | null;
}

interface SwMessageEvent extends Event {
  data?: { type?: string } | null;
}

interface SwGlobalScope {
  __WB_MANIFEST: Array<PrecacheManifestItem | string>;
  location: Location;
  skipWaiting: () => Promise<void>;
  addEventListener: (type: string, listener: (event: SwMessageEvent) => void) => void;
}

declare const self: SwGlobalScope;

const BASE_CANONICAL_ROUTES: string[] = [
  '/',
  '/tools',
  '/merge-pdf',
  '/split-pdf',
  '/extract-pdf-pages',
  '/crop-pdf',
  '/compress-pdf',
  '/images-to-pdf',
  '/pdf-to-images',
  '/jpg-to-pdf',
  '/png-to-pdf',
  '/image-to-pdf',
  '/pdf-to-jpg',
  '/pdf-to-png',
  '/rotate-pdf',
  '/delete-pdf-pages',
  '/reorder-pdf-pages',
  '/add-page-numbers',
  '/header-footer-pdf',
  '/fill-pdf-form',
  '/compare-pdfs',
  '/repair-pdf',
  '/markdown-to-pdf',
  '/edit-pdf',
  '/watermark-pdf',
  '/ocr-pdf',
  '/edit-pdf-metadata',
  '/unlock-pdf',
  '/protect-pdf',
  '/sign-pdf',
  '/banking-finance',
  '/banking/us-banks',
  '/banking/financial-templates',
  '/banking/financial-pdf-form-filler',
  '/redact-pdf',
  '/verify',
  '/how-we-protect-privacy',
  '/compare/pdfquick-vs-ilovepdf',
  '/compare/pdfquick-vs-smallpdf',
  '/compare/pdfquick-vs-pdf24',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/dmca',
  '/licenses',
  '/guides',
  '/guides/merge-pdf-without-uploading',
  '/guides/jpg-to-pdf-step-by-step',
  '/guides/redact-pdf-what-happens',
  '/guides/local-vs-cloud-pdf-tools',
  '/guides/financial-documents-privacy',
  '/guides/split-large-pdf',
  '/guides/extract-pages-from-pdf',
  '/guides/rotate-reorder-pdf-pages',
];

const LEGACY_BANK_REDIRECT_RE =
  /^\/(ar\/)?banking\/us-banks\/(chase|bank-of-america|wells-fargo|citi|us-bank)$/;

const CANONICAL_ROUTES = new Set<string>([
  ...BASE_CANONICAL_ROUTES,
  ...BASE_CANONICAL_ROUTES.map((route) => (route === '/' ? '/ar' : `/ar${route}`)),
]);

function normalizeNavPath(pathname: string): string {
  if (!pathname) return '/';
  const withoutIndex = pathname.replace(/\/index\.html$/i, '');
  const normalized = withoutIndex.replace(/\/+$/, '') || '/';
  return normalized;
}

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
clientsClaim();

// Safe opt-in activation only when explicitly requested by user action
self.addEventListener('message', (event: SwMessageEvent) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void self.skipWaiting();
  }
});

// Serve each canonical route's own pre-rendered SSR HTML (online & offline),
// leave /home and legacy US bank sub-routes network-first (preserving 301 online, offline fallback),
// and leave unknown routes / verification files untouched so server returns authentic 404 / static HTML.
registerRoute(
  ({ request, url }) => {
    if (request.mode !== 'navigate') return false;
    if (url.origin !== self.location.origin) return false;
    const normalized = normalizeNavPath(url.pathname);
    return (
      CANONICAL_ROUTES.has(normalized) ||
      normalized === '/home' ||
      normalized === '/ar/home' ||
      LEGACY_BANK_REDIRECT_RE.test(normalized)
    );
  },
  async ({ request, url }) => {
    const normalized = normalizeNavPath(url.pathname);

    if (normalized === '/home' || normalized === '/ar/home') {
      try {
        return await fetch(request);
      } catch {
        const targetHtml = normalized === '/ar/home' ? '/ar/index.html' : '/index.html';
        const homeHtml = await matchPrecache(targetHtml);
        return homeHtml || Response.error();
      }
    }

    if (LEGACY_BANK_REDIRECT_RE.test(normalized)) {
      try {
        return await fetch(request);
      } catch {
        const targetHtml = normalized.startsWith('/ar/')
          ? '/ar/banking/us-banks/index.html'
          : '/banking/us-banks/index.html';
        const bankHtml =
          (await matchPrecache(targetHtml)) || (await matchPrecache(targetHtml.replace(/^\//, '')));
        return bankHtml || Response.error();
      }
    }

    const routeHtmlPath = normalized === '/' ? '/index.html' : `${normalized}/index.html`;
    const precachedHtml =
      (await matchPrecache(routeHtmlPath)) ||
      (await matchPrecache(routeHtmlPath.replace(/^\//, '')));
    if (precachedHtml) {
      return precachedHtml;
    }

    try {
      return await fetch(request);
    } catch {
      const fallbackShell =
        (await matchPrecache('/index.html')) || (await matchPrecache('index.html'));
      return fallbackShell || Response.error();
    }
  }
);

registerRoute(
  ({ request, url }) =>
    request.method === 'GET' &&
    url.origin === self.location.origin &&
    url.pathname.startsWith('/tesseract/'),
  new CacheFirst({
    cacheName: 'local-tesseract-ocr-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 60 * 60 * 24 * 180,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
  'GET'
);

registerRoute(
  ({ request, url }) =>
    request.method === 'GET' &&
    url.origin === self.location.origin &&
    url.pathname.startsWith('/fonts/'),
  new CacheFirst({
    cacheName: 'local-pdf-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 180,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
  'GET'
);

registerRoute(
  ({ request, url }) =>
    request.method === 'GET' &&
    url.origin === self.location.origin &&
    /^\/assets\/.*\.wasm$/i.test(url.pathname),
  new CacheFirst({
    cacheName: 'local-wasm-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 5,
        maxAgeSeconds: 60 * 60 * 24 * 180,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
  'GET'
);

