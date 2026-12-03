process.env.NODE_ENV = 'production';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build as viteBuild } from 'vite';
import react from '@vitejs/plugin-react';
import { build as esbuildBuild } from 'esbuild';
import { injectManifest } from 'workbox-build';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_OUT_DIR = path.join(ROOT_DIR, '.ssr-tmp');
const DEFAULT_PRODUCTION_URL = 'https://bdf-mufv.vercel.app';

function cleanEnvValue(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || /^(MY_|YOUR_|example|placeholder|changeme)/i.test(trimmed)) {
    return '';
  }
  return trimmed;
}

function resolveProductionBaseUrl() {
  const candidates = [process.env.VITE_SITE_URL, process.env.VITE_PUBLIC_SITE_URL];
  for (const raw of candidates) {
    const cleaned = cleanEnvValue(raw);
    if (!cleaned) continue;
    try {
      const parsed = new URL(cleaned);
      const host = parsed.hostname.toLowerCase();
      if (
        (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
        host !== 'localhost' &&
        host !== '127.0.0.1' &&
        !host.includes('ais-dev-') &&
        !host.endsWith('.run.app')
      ) {
        return parsed.origin.replace(/\/+$/, '');
      }
    } catch {
      // ignore invalid URL
    }
  }
  return DEFAULT_PRODUCTION_URL;
}

function resolveAdSenseIds() {
  const rawPub = cleanEnvValue(process.env.VITE_ADSENSE_PUBLISHER_ID) || 'ca-pub-1175958520157388';
  const match = rawPub.match(/^(?:ca-)?(pub-\d{16})$/i);
  if (!match) return { enabled: false, clientId: null, publisherId: null };
  const publisherId = match[1].toLowerCase();
  const rawEnabled = cleanEnvValue(process.env.VITE_ADSENSE_ENABLED);
  return {
    enabled: rawEnabled ? rawEnabled === 'true' : true,
    clientId: `ca-${publisherId}`,
    publisherId,
  };
}

function buildConsentHeadScript() {
  const inlineJs = `(function(){window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments);}if(typeof window.gtag!=='function'){window.gtag=gtag;}if(!window.__pdfquickConsentDefaultSet){window.__pdfquickConsentDefaultSet=true;window.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});try{var raw=localStorage.getItem('pdfquick_consent_v1');if(raw){var p=JSON.parse(raw);if(p&&p.updatedAt&&(p.ad_storage==='granted'||p.ad_storage==='denied')){window.gtag('consent','update',{ad_storage:p.ad_storage,ad_user_data:p.ad_user_data||'denied',ad_personalization:p.ad_personalization||'denied',analytics_storage:p.analytics_storage||'denied'});}}}catch(e){}}})();`;
  return `<script id="pdfquick-consent-default">${inlineJs}</script>`;
}

/**
 * Safely merge Google AdSense authorized seller record into ads.txt without duplicating lines.
 */
function mergeAdsTxtContent(existingContent, googlePublisherId) {
  const rawLines = String(existingContent || '').split(/\r?\n/);
  const outputLines = [];
  const seenRecords = new Set();
  const seenDirectives = new Set();

  const normalizeRecordKey = (line) => {
    const withoutComment = line.split('#')[0].trim();
    if (!withoutComment) return null;
    if (withoutComment.includes('=')) {
      const [k, ...rest] = withoutComment.split('=');
      return `var:${k.trim().toLowerCase()}=${rest.join('=').trim().toLowerCase()}`;
    }
    const parts = withoutComment.split(',').map((p) => p.trim().toLowerCase());
    if (parts.length < 3) return `raw:${withoutComment.toLowerCase()}`;
    return `rec:${parts.slice(0, 4).join('|')}`;
  };

  for (const line of rawLines) {
    const trimmed = String(line || '').trim();
    if (!trimmed) {
      if (outputLines.length > 0 && outputLines[outputLines.length - 1] !== '') {
        outputLines.push('');
      }
      continue;
    }
    if (trimmed.startsWith('#')) {
      if (!seenDirectives.has(trimmed)) {
        seenDirectives.add(trimmed);
        outputLines.push(trimmed);
      }
      continue;
    }
    const key = normalizeRecordKey(trimmed);
    if (key && seenRecords.has(key)) {
      continue;
    }
    if (key) seenRecords.add(key);
    outputLines.push(trimmed);
  }

  if (googlePublisherId) {
    const googleLine = `google.com, ${googlePublisherId}, DIRECT, f08c47fec0942fa0`;
    const googleKey = normalizeRecordKey(googleLine);
    if (googleKey && !seenRecords.has(googleKey)) {
      seenRecords.add(googleKey);
      if (outputLines.length > 0 && outputLines[outputLines.length - 1] !== '') {
        outputLines.push('');
      }
      outputLines.push('# Google AdSense Authorized Seller');
      outputLines.push(googleLine);
    }
  }

  while (outputLines.length > 0 && outputLines[outputLines.length - 1] === '') {
    outputLines.pop();
  }
  return outputLines.join('\n') + '\n';
}

function escapeHtmlText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

const SW_SRC_PATH = path.join(ROOT_DIR, 'src', 'sw.ts');

/**
 * Vite SSR plugin that replaces browser-only PDF viewer packages (react-pdf / pdfjs_viewer)
 * with tiny SSR-safe no-ops. Real PdfPreview only mounts after a user selects a file in browser.
 */
function ssrBrowserLibStubPlugin() {
  const virtualWorkerId = '\0ssr-stub:pdf-worker-url';
  const virtualReactPdfId = '\0ssr-stub:react-pdf';

  return {
    name: 'pdfquick-ssr-browser-stub',
    enforce: 'pre',
    resolveId(id) {
      if (id.includes('pdf.worker') && id.includes('?url')) {
        return virtualWorkerId;
      }
      if (id === 'react-pdf') {
        return virtualReactPdfId;
      }
      return null;
    },
    load(id) {
      if (id === virtualWorkerId) {
        return `export default '/assets/pdf.worker.min.mjs';`;
      }
      if (id === virtualReactPdfId) {
        return [
          `export const pdfjs = { GlobalWorkerOptions: {} };`,
          `export const Document = () => null;`,
          `export const Page = () => null;`,
          `export default { pdfjs, Document, Page };`,
        ].join('\n');
      }
      return null;
    },
  };
}

function buildRouteHtmlDocument(templateHtml, routePath, appHtml, head) {
  const canonical = head.canonicalHref;
  const isArabic = head.locale === 'ar' || routePath === '/ar' || routePath.startsWith('/ar/');
  const ogImageUrl = `${head.canonicalHref ? new URL(head.canonicalHref).origin : DEFAULT_PRODUCTION_URL}/og-image.png`;
  const escapedTitle = escapeHtmlText(head.title);
  const escapedTitleAttr = escapeHtmlAttr(head.title);
  const escapedDescAttr = escapeHtmlAttr(head.description);

  let html = templateHtml;

  // Set <html lang="ar" dir="rtl"> for Arabic routes, <html lang="en" dir="ltr"> for English routes
  html = html.replace(
    /<html[^>]*>/i,
    () => (isArabic ? '<html lang="ar" dir="rtl">' : '<html lang="en" dir="ltr">')
  );

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapedTitle}</title>`);

  // Replace or insert robots meta
  if (/<meta\s+name="robots"[^>]*>/i.test(html)) {
    html = html.replace(
      /<meta\s+name="robots"[^>]*>/i,
      () => `<meta name="robots" content="${head.noindex ? 'noindex, nofollow' : 'index, follow'}" />`
    );
  }

  // Replace meta description (multiline-safe)
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    () => `<meta name="description" content="${escapedDescAttr}" />`
  );

  // Replace canonical link
  if (canonical) {
    html = html.replace(
      /<link\s+rel="canonical"[^>]*\/?>/i,
      () => `<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`
    );
  } else {
    html = html.replace(/<link\s+rel="canonical"[^>]*\/?>\s*/gi, '');
  }

  // Replace existing hreflang tags cleanly (en, ar, and x-default)
  html = html.replace(/<link[^>]*rel="alternate"[^>]*hreflang="[^"]*"[^>]*\/?>\s*/gi, '');
  if (canonical && !head.noindex && head.enHref && head.arHref) {
    const hreflangTags = [
      `<link id="pdfquick-hreflang-en" rel="alternate" hreflang="en" href="${escapeHtmlAttr(head.enHref)}" />`,
      `<link id="pdfquick-hreflang-ar" rel="alternate" hreflang="ar" href="${escapeHtmlAttr(head.arHref)}" />`,
      `<link id="pdfquick-hreflang-x-default" rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(head.enHref)}" />`,
    ].join('\n    ');
    html = html.replace(
      /(<link\s+rel="canonical"[^>]*\/?>)/i,
      (_match, canonTag) => `${canonTag}\n    ${hreflangTags}`
    );
  }

  // Replace OpenGraph & Twitter Card tags (including 1200x630 social image & og:locale)
  html = html.replace(
    /<meta\s+property="og:locale"[^>]*\/?>/i,
    () => `<meta property="og:locale" content="${isArabic ? 'ar_SA' : 'en_US'}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[^>]*\/?>/i,
    () => `<meta property="og:title" content="${escapedTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    () => `<meta property="og:description" content="${escapedDescAttr}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[^>]*\/?>/i,
    () => `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
  );
  if (canonical) {
    html = html.replace(
      /<meta\s+property="og:url"[^>]*\/?>/i,
      () => `<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`
    );
  } else {
    html = html.replace(/<meta\s+property="og:url"[^>]*\/?>\s*/gi, '');
  }

  html = html.replace(
    /<meta\s+name="twitter:title"[^>]*\/?>/i,
    () => `<meta name="twitter:title" content="${escapedTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    () => `<meta name="twitter:description" content="${escapedDescAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[^>]*\/?>/i,
    () => `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
  );

  // Inject Consent Mode v2 default once cleanly before </head> if not already present in template
  if (!html.includes('id="pdfquick-consent-default"')) {
    html = html.replace(
      /<meta\s+charset="UTF-8"\s*\/?>/i,
      (match) => `${match}\n    ${buildConsentHeadScript()}`
    );
  }

  const headInjections = [];

  // Inject JSON-LD structured data cleanly before </head>
  if (!head.noindex && head.schema) {
    headInjections.push(
      `<script id="pdfquick-seo-structured-data" type="application/ld+json">${safeJsonLd(head.schema)}</script>`
    );
  }
  if (!head.noindex && head.faqSchema) {
    const toolAttr = routePath === '/' ? 'home' : routePath.replace(/^\//, '');
    headInjections.push(
      `<script id="pdfquick-faq-jsonld" type="application/ld+json" data-tool="${escapeHtmlAttr(toolAttr)}">${safeJsonLd(head.faqSchema)}</script>`
    );
  }

  if (headInjections.length > 0) {
    html = html.replace('</head>', () => `    ${headInjections.join('\n    ')}\n  </head>`);
  }

  // Inject rendered React HTML & data-ssr-route marker into #root
  // Use function replacer so '$' sequences inside financial numbers (e.g. $15,200.00) never trigger $1 backreference corruption
  html = html.replace(
    /<div\s+id="root"\s+class="([^"]*)"\s*><\/div>/i,
    (_match, classAttr) => `<div id="root" class="${classAttr}" data-ssr-route="${escapeHtmlAttr(routePath)}">${appHtml}</div>`
  );

  return html;
}

async function verifySitemapParity(routes) {
  const sitemapXml = await fs.readFile(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const locMatches = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
  const sitemapPaths = locMatches.map((loc) => {
    const url = new URL(loc);
    return url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '');
  });

  const routeSet = new Set(routes);
  const sitemapSet = new Set(sitemapPaths);

  const missingFromPrerender = sitemapPaths.filter((p) => !routeSet.has(p));
  const missingFromSitemap = routes.filter((p) => !sitemapSet.has(p));

  if (missingFromPrerender.length > 0 || missingFromSitemap.length > 0) {
    throw new Error(
      `Sitemap/prerender route mismatch. Missing from prerender: [${missingFromPrerender.join(', ')}], missing from sitemap: [${missingFromSitemap.join(', ')}]`
    );
  }
  return sitemapXml;
}

async function emitDomainAwareDistArtifacts(sitemapTemplateXml, baseUrl, adsense) {
  // 1. Emit dist/robots.txt matched to active baseUrl
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');
  await fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // 2. Emit dist/sitemap.xml matched to active baseUrl
  const updatedSitemap = sitemapTemplateXml.replaceAll(DEFAULT_PRODUCTION_URL, baseUrl);
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), updatedSitemap, 'utf8');

  // 3. Emit Google AdSense-only ads.txt without duplicating lines
  const publicAdsPath = path.join(ROOT_DIR, 'public', 'ads.txt');
  let existingAdsTxt = '';
  try {
    existingAdsTxt = await fs.readFile(publicAdsPath, 'utf8');
  } catch {
    existingAdsTxt = '';
  }
  const mergedAdsTxt = mergeAdsTxtContent(existingAdsTxt, adsense.publisherId);
  await fs.writeFile(path.join(DIST_DIR, 'ads.txt'), mergedAdsTxt, 'utf8');
}

async function run() {
  const baseUrl = resolveProductionBaseUrl();
  const adsense = resolveAdSenseIds();

  const templatePath = path.join(DIST_DIR, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf8');

  await fs.rm(SSR_OUT_DIR, { recursive: true, force: true });

  try {
    console.log(`[prerender] Compiling SSR bundle for static route generation (baseUrl=${baseUrl})...`);
    await viteBuild({
      configFile: false,
      root: ROOT_DIR,
      logLevel: 'warn',
      plugins: [ssrBrowserLibStubPlugin(), react()],
      resolve: {
        alias: {
          '@': ROOT_DIR,
        },
      },
      ssr: {
        // Ensure workspace dependencies are resolved smoothly in Node SSR
        noExternal: ['lucide-react', 'bidi-js', 'arabic-reshaper'],
      },
      build: {
        ssr: 'src/entry-server.tsx',
        outDir: SSR_OUT_DIR,
        emptyOutDir: true,
        rollupOptions: {
          output: {
            format: 'es',
            entryFileNames: 'entry-server.mjs',
          },
        },
      },
    });

    const serverModuleUrl = pathToFileURL(path.join(SSR_OUT_DIR, 'entry-server.mjs')).href;
    const { CANONICAL_PRERENDER_ROUTES, renderRouteToHtml } = await import(serverModuleUrl);

    const sitemapTemplateXml = await verifySitemapParity(CANONICAL_PRERENDER_ROUTES);

    const seenTitles = new Map();
    const seenDescs = new Map();

    for (const routePath of CANONICAL_PRERENDER_ROUTES) {
      const { appHtml, head } = renderRouteToHtml(routePath);

      const h1Count = (appHtml.match(/<h1[\s>]/gi) || []).length;
      if (h1Count !== 1) {
        throw new Error(`Expected exactly 1 <h1> on route ${routePath}, found ${h1Count}`);
      }
      if (!head.title || !head.description || !head.canonicalHref) {
        throw new Error(`Missing SEO title/description/canonical on route ${routePath}`);
      }
      if (seenTitles.has(head.title)) {
        throw new Error(`Duplicate <title> "${head.title}" on ${routePath} and ${seenTitles.get(head.title)}`);
      }
      if (seenDescs.has(head.description)) {
        throw new Error(
          `Duplicate <meta description> on ${routePath} and ${seenDescs.get(head.description)}`
        );
      }
      seenTitles.set(head.title, routePath);
      seenDescs.set(head.description, routePath);

      const finalHtml = buildRouteHtmlDocument(templateHtml, routePath, appHtml, head);

      const outFile =
        routePath === '/'
          ? path.join(DIST_DIR, 'index.html')
          : path.join(DIST_DIR, routePath.replace(/^\//, ''), 'index.html');

      await fs.mkdir(path.dirname(outFile), { recursive: true });
      await fs.writeFile(outFile, finalHtml, 'utf8');
    }

    await emitDomainAwareDistArtifacts(sitemapTemplateXml, baseUrl, adsense);

    console.log(`[prerender] Successfully pre-rendered ${CANONICAL_PRERENDER_ROUTES.length} static routes.`);

    // Rebuild custom sw.ts and inject Workbox precache manifest after writing prerendered HTML files
    // so precache revisions match 100%, each canonical route resolves to its own SSR HTML,
    // and verification files / crawler-only assets / nonexistent routes are never precached.
    const swTemplatePath = path.join(SSR_OUT_DIR, 'sw-template.js');
    await esbuildBuild({
      entryPoints: [SW_SRC_PATH],
      outfile: swTemplatePath,
      bundle: true,
      minify: true,
      format: 'iife',
      platform: 'browser',
      target: ['es2020'],
      define: {
        'process.env.NODE_ENV': '"production"',
      },
    });

    const swDest = path.join(DIST_DIR, 'sw.js');
    const { count, size } = await injectManifest({
      swSrc: swTemplatePath,
      swDest,
      globDirectory: DIST_DIR,
      globPatterns: ['**/*.{js,mjs,css,html,ico,png,svg,woff2}'],
      globIgnores: [
        'tesseract/**',
        'fonts/**',
        '404.html',
        'og-image.png',
        'google*.html',
        '**/google*.html',
        'assets/aistudio/**',
        '**/*.map',
      ],
      maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
    });

    console.log(`[prerender] Injected sw.js precache manifest (${count} entries, ${(size / 1024 / 1024).toFixed(2)} MB).`);
  } finally {
    await fs.rm(SSR_OUT_DIR, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
