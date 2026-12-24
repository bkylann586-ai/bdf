import fs from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {PUBLISHED_GUIDES} from './src/lib/guidesCatalog.ts';

const ALL_OPTIONAL_LANGS = ['es', 'pt', 'id', 'de', 'hi', 'fr', 'ru', 'tr'] as const;

function getDisabledLangGlobIgnores(): string[] {
  const raw = process.env.VITE_ENABLED_LANGS ?? process.env.ENABLED_LANGS ?? '';
  const enabledSet = new Set(
    raw
      .split(/[\s,;]+/)
      .map((token) => {
        const lower = token.trim().toLowerCase();
        return lower === 'pt-br' || lower === 'pt_br' ? 'pt' : lower;
      })
      .filter(Boolean)
  );
  for (const lang of ALL_OPTIONAL_LANGS) {
    const flag =
      process.env[`VITE_ENABLE_LANG_${lang.toUpperCase()}`] ??
      process.env[`ENABLE_LANG_${lang.toUpperCase()}`];
    if (flag === 'true' || flag === '1') enabledSet.add(lang);
    if (flag === 'false' || flag === '0') enabledSet.delete(lang);
  }
  return ALL_OPTIONAL_LANGS.filter((lang) => !enabledSet.has(lang)).map((lang) => `${lang}/**`);
}

function prerenderStaticRoutePreviewPlugin(): Plugin {
  return {
    name: 'pdfquick-prerender-preview',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next();
        }
        const [pathname, search] = req.url.split('?');
        const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
        if (normalized === '/sitemap.xml') {
          res.statusCode = 301;
          res.setHeader('Location', '/sitemap-index.xml' + (search ? `?${search}` : ''));
          res.end();
          return;
        }
        if (normalized === '/home') {
          res.statusCode = 301;
          res.setHeader('Location', '/' + (search ? `?${search}` : ''));
          res.end();
          return;
        }
        if (normalized === '/ar/home') {
          res.statusCode = 301;
          res.setHeader('Location', '/ar' + (search ? `?${search}` : ''));
          res.end();
          return;
        }
        if (
          /^\/(ar\/)?banking\/us-banks\/(chase|bank-of-america|wells-fargo|citi|us-bank)$/.test(
            normalized
          )
        ) {
          const target = normalized.startsWith('/ar/') ? '/ar/banking/us-banks' : '/banking/us-banks';
          res.statusCode = 301;
          res.setHeader('Location', target + (search ? `?${search}` : ''));
          res.end();
          return;
        }
        if (/^\/(ar\/)?banking\/financial-document-privacy$/.test(normalized)) {
          const target = normalized.startsWith('/ar/') ? '/ar/redact-pdf' : '/redact-pdf';
          res.statusCode = 301;
          res.setHeader('Location', target + (search ? `?${search}` : ''));
          res.end();
          return;
        }
        if (!path.posix.extname(normalized)) {
          const distDir = path.resolve(server.config.root, server.config.build.outDir || 'dist');
          const candidate =
            normalized === '/'
              ? path.join(distDir, 'index.html')
              : path.join(distDir, normalized.replace(/^\//, ''), 'index.html');
          if (fs.existsSync(candidate)) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            fs.createReadStream(candidate).pipe(res);
            return;
          }
          const notFoundPage = path.join(distDir, '404.html');
          if (fs.existsSync(notFoundPage)) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            fs.createReadStream(notFoundPage).pipe(res);
            return;
          }
        }
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      prerenderStaticRoutePreviewPlugin(),
      react(),
      tailwindcss(),
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        registerType: 'prompt',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'PDFQuick – Free Private PDF Tools',
          short_name: 'PDFQuick',
          description:
            'Fast, private client-side PDF utilities that run locally in your browser and work offline after first use with zero file uploads.',
          theme_color: '#ffffff',
          background_color: '#ffffff',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        injectManifest: {
          globPatterns: [
            'index.html',
            'theme-init.js',
            'consent-init.js',
            'manifest.webmanifest',
            'icon.svg',
            'apple-touch-icon.png',
            'pwa-*.png',
            'assets/index-*.{js,css}',
            'assets/vendor-react-*.js',
            'assets/vite-preload-*.js',
          ],
          globIgnores: [
            'tesseract/**',
            'pdfjs/**',
            '**/*.wasm',
            '404.html',
            'og-image.png',
            'google*.html',
            '**/google*.html',
            'assets/aistudio/**',
            '**/*.map',
            ...getDisabledLangGlobIgnores(),
          ],
          maximumFileSizeToCacheInBytes: 1024 * 1024,
        },
        devOptions: {
          enabled: process.env.DISABLE_HMR !== 'true',
          type: 'module',
        },
      }),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vite-preload',
                test: /preload-helper/,
                priority: 40,
              },
              {
                name: 'vendor-react',
                test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              {
                name: 'pdfjs-core',
                test: /[\\/]node_modules[\\/]pdfjs-dist[\\/]/,
                priority: 25,
              },
              {
                name: 'pdf-lib',
                test: /[\\/]node_modules[\\/]pdf-lib[\\/]/,
                priority: 20,
              },
            ],
          },
        },
      },
    },
    define: {
      ...(process.env.VITE_ADS_ENABLED === undefined && process.env.ADS_ENABLED !== undefined
        ? { 'import.meta.env.VITE_ADS_ENABLED': JSON.stringify(process.env.ADS_ENABLED) }
        : {}),
      ...(process.env.VITE_SITE_URL === undefined && process.env.SITE_URL !== undefined
        ? { 'import.meta.env.VITE_SITE_URL': JSON.stringify(process.env.SITE_URL) }
        : {}),
      'import.meta.env.VITE_BUILD_DATE': JSON.stringify(
        process.env.VITE_BUILD_DATE || process.env.BUILD_DATE || new Date().toISOString().slice(0, 10)
      ),
      'import.meta.env.VITE_BUILD_SHA': JSON.stringify(
        process.env.VITE_BUILD_SHA || process.env.VERCEL_GIT_COMMIT_SHA || process.env.BUILD_SHA || ''
      ),
      'import.meta.env.VITE_GITHUB_URL': JSON.stringify(process.env.VITE_GITHUB_URL || ''),
      'import.meta.env.VITE_ENABLED_LANGS': JSON.stringify(
        process.env.VITE_ENABLED_LANGS ?? process.env.ENABLED_LANGS ?? ''
      ),
      'import.meta.env.VITE_HAS_PUBLISHED_GUIDES': JSON.stringify(
        PUBLISHED_GUIDES.length > 0 ? 'true' : 'false'
      ),
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
