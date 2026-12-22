process.env.NODE_ENV = 'production';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build as viteBuild } from 'vite';
import react from '@vitejs/plugin-react';
import { build as esbuildBuild } from 'esbuild';
import { injectManifest } from 'workbox-build';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.resolve(ROOT_DIR, cleanEnvValue(process.env.BUILD_OUT_DIR) || 'dist');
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
  const candidates = [
    process.env.VITE_SITE_URL,
    process.env.SITE_URL,
    process.env.VITE_PUBLIC_SITE_URL,
  ];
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

function buildConsentHeadScript() {
  return '<script id="pdfquick-consent-default" src="/consent-init.js"></script>';
}

function buildThemeHeadScript() {
  return '<script id="pdfquick-theme-init" src="/theme-init.js"></script>';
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

function buildRouteHtmlDocument(
  templateHtml,
  routePath,
  appHtml,
  head,
  baseUrl = DEFAULT_PRODUCTION_URL,
  adsenseClientId = null
) {
  const canonical = head.canonicalHref;
  const htmlLang = head.htmlLang || 'en';
  const dir = head.dir === 'rtl' ? 'rtl' : 'ltr';
  const ogLocale = head.ogLocale || (head.locale === 'ar' ? 'ar_SA' : 'en_US');
  const isArabic = head.locale === 'ar' || routePath === '/ar' || routePath.startsWith('/ar/');
  const isHindi = head.locale === 'hi' || routePath === '/hi' || routePath.startsWith('/hi/');
  const ogImageUrl = `${head.canonicalHref ? new URL(head.canonicalHref).origin : baseUrl}/og-image.png`;
  const escapedTitle = escapeHtmlText(head.title);
  const escapedTitleAttr = escapeHtmlAttr(head.title);
  const escapedDescAttr = escapeHtmlAttr(head.description);

  let html = templateHtml.replace(
    /<script\b[^>]*src=["']https:\/\/pagead2\.googlesyndication\.com\/[^"']*["'][^>]*>[\s\S]*?<\/script>\s*/gi,
    ''
  );
  if (adsenseClientId && !/<meta\s+name=["']google-adsense-account["'][^>]*>/i.test(html)) {
    html = html.replace(
      '</head>',
      () => `    <meta name="google-adsense-account" content="${escapeHtmlAttr(adsenseClientId)}" />\n  </head>`
    );
  }

  // Set dynamic <html lang="..." dir="..."> matching route language metadata
  html = html.replace(
    /<html[^>]*>/i,
    () => `<html lang="${escapeHtmlAttr(htmlLang)}" dir="${dir}">`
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

  // Replace hreflang tags cleanly (strictly enabled languages + x-default; omitted on noindex/disabled routes)
  html = html.replace(/<link[^>]*rel="alternate"[^>]*hreflang="[^"]*"[^>]*\/?>\s*/gi, '');
  const hreflangs = Array.isArray(head.hreflangs) ? head.hreflangs : [];
  if (canonical && !head.noindex && hreflangs.length > 0) {
    const hreflangTags = hreflangs
      .map(
        (entry) =>
          `<link id="pdfquick-hreflang-${escapeHtmlAttr(entry.hreflang)}" rel="alternate" hreflang="${escapeHtmlAttr(entry.hreflang)}" href="${escapeHtmlAttr(entry.href)}" />`
      )
      .join('\n    ');
    html = html.replace(
      /(<link\s+rel="canonical"[^>]*\/?>)/i,
      (_match, canonTag) => `${canonTag}\n    ${hreflangTags}`
    );
  }

  // Replace OpenGraph & Twitter Card tags (including 1200x630 social image & og:locale)
  html = html.replace(
    /<meta\s+property="og:locale"[^>]*\/?>/i,
    () => `<meta property="og:locale" content="${escapeHtmlAttr(ogLocale)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[^>]*\/?>/i,
    () => `<meta property="og:title" content="${escapedTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    () => `<meta property="og:description" content="${escapedDescAttr}" />`
  );
  const imageAltAttr = escapeHtmlAttr(
    isArabic
      ? 'PDFQuick – أدوات PDF والمستندات المالية مجاناً وبخصوصية تامة داخل المتصفح'
      : 'PDFQuick – Free, Private Online PDF and Financial Document Tools'
  );
  html = html.replace(
    /<meta\s+property="og:image"[^>]*\/?>/i,
    () => `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"[^>]*\/?>/i,
    () => `<meta property="og:image:alt" content="${imageAltAttr}" />`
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
  html = html.replace(
    /<meta\s+name="twitter:image:alt"[^>]*\/?>/i,
    () => `<meta name="twitter:image:alt" content="${imageAltAttr}" />`
  );

  // Inject Consent Mode v2 default and synchronous theme-init.js before any CSS if missing
  if (!html.includes('id="pdfquick-consent-default"')) {
    html = html.replace(
      /<meta\s+charset="UTF-8"\s*\/?>/i,
      (match) => `${match}\n    ${buildConsentHeadScript()}`
    );
  }
  if (!html.includes('src="/theme-init.js"')) {
    const firstCssRe = /<link\b[^>]*rel=["']stylesheet["'][^>]*>/i;
    if (firstCssRe.test(html)) {
      html = html.replace(firstCssRe, (cssTag) => `${buildThemeHeadScript()}\n    ${cssTag}`);
    } else {
      html = html.replace(
        /<meta\s+charset="UTF-8"\s*\/?>/i,
        (match) => `${match}\n    ${buildThemeHeadScript()}`
      );
    }
  }

  const headInjections = [];

  if (isArabic && !html.includes('href="/fonts/NotoSansArabic-Regular.woff2"')) {
    const firstCssRe = /<link\b[^>]*rel=["']stylesheet["'][^>]*>/i;
    const fontPreload = [
      '<link rel="preload" as="font" type="font/woff2" href="/fonts/NotoSansArabic-Regular.woff2" crossorigin />',
      '<link rel="preload" as="font" type="font/woff2" href="/fonts/NotoSansArabic-Bold.woff2" crossorigin />',
    ].join('\n    ');
    if (firstCssRe.test(html)) {
      html = html.replace(firstCssRe, (cssTag) => `${fontPreload}\n    ${cssTag}`);
    } else {
      headInjections.push(fontPreload);
    }
  }

  if (isHindi && !html.includes('href="/fonts/NotoSansDevanagari-Regular.woff2"')) {
    const firstCssRe = /<link\b[^>]*rel=["']stylesheet["'][^>]*>/i;
    const fontPreload =
      '<link rel="preload" as="font" type="font/woff2" href="/fonts/NotoSansDevanagari-Regular.woff2" crossorigin />';
    if (firstCssRe.test(html)) {
      html = html.replace(firstCssRe, (cssTag) => `${fontPreload}\n    ${cssTag}`);
    } else {
      headInjections.push(fontPreload);
    }
  }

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

async function verifyCoreSitemapParity(baseRoutes) {
  const sitemapXml = await fs.readFile(path.join(ROOT_DIR, 'public', 'sitemap.xml'), 'utf8');
  const locMatches = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
  const sitemapPaths = locMatches.map((loc) => {
    const url = new URL(loc);
    return url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '');
  });

  const expectedCoreRoutes = [
    ...baseRoutes,
    ...baseRoutes.map((route) => (route === '/' ? '/ar' : `/ar${route}`)),
  ];
  const routeSet = new Set(expectedCoreRoutes);
  const sitemapSet = new Set(sitemapPaths);

  const missingFromPrerender = sitemapPaths.filter((p) => !routeSet.has(p));
  const missingFromSitemap = expectedCoreRoutes.filter((p) => !sitemapSet.has(p));

  if (missingFromPrerender.length > 0 || missingFromSitemap.length > 0) {
    throw new Error(
      `Sitemap/prerender core EN+AR route mismatch. Missing from prerender: [${missingFromPrerender.join(', ')}], missing from sitemap: [${missingFromSitemap.join(', ')}]`
    );
  }
  return sitemapXml;
}

function resolveSitemapPriority(canonicalBase) {
  if (canonicalBase === '/') return { changefreq: 'weekly', priority: '1.0' };
  if (canonicalBase === '/tools' || canonicalBase === '/banking-finance') {
    return { changefreq: 'weekly', priority: '0.9' };
  }
  if (canonicalBase === '/guides') return { changefreq: 'weekly', priority: '0.8' };
  if (canonicalBase.startsWith('/guides/')) return { changefreq: 'monthly', priority: '0.7' };
  if (canonicalBase === '/about' || canonicalBase === '/contact' || canonicalBase === '/privacy' || canonicalBase === '/terms' || canonicalBase === '/licenses') {
    return { changefreq: 'monthly', priority: '0.5' };
  }
  if (canonicalBase === '/dmca') return { changefreq: 'monthly', priority: '0.4' };
  return { changefreq: 'monthly', priority: '0.9' };
}

function buildUrlsetXml(entries, baseUrl) {
  const urls = entries
    .map(({ canonicalBase, localizedPath }) => {
      const { changefreq, priority } = resolveSitemapPriority(canonicalBase);
      const loc = localizedPath === '/' ? `${baseUrl}/` : `${baseUrl}${localizedPath}`;
      return [
        '  <url>',
        `    <loc>${escapeHtmlText(loc)}</loc>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function emitDomainAwareDistArtifacts(
  baseUrl,
  adsense,
  siteCounts,
  sitemapRoutesByLang
) {
  const enabledLangs = Object.keys(sitemapRoutesByLang);

  // 1. Emit per-language sitemap-{lang}.xml for enabled languages ONLY
  const allSitemapEntries = [];
  for (const lang of enabledLangs) {
    const entries = sitemapRoutesByLang[lang] || [];
    allSitemapEntries.push(...entries);
    const langSitemapXml = buildUrlsetXml(entries, baseUrl);
    await fs.writeFile(path.join(DIST_DIR, `sitemap-${lang}.xml`), langSitemapXml, 'utf8');
  }

  // 2. Emit combined dist/sitemap.xml & dist/sitemap-index.xml for enabled languages ONLY
  const combinedSitemapXml = buildUrlsetXml(allSitemapEntries, baseUrl);
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), combinedSitemapXml, 'utf8');

  const sitemapIndexEntries = enabledLangs
    .map(
      (lang) =>
        `  <sitemap>\n    <loc>${escapeHtmlText(`${baseUrl}/sitemap-${lang}.xml`)}</loc>\n  </sitemap>`
    )
    .join('\n');
  const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapIndexEntries}\n</sitemapindex>\n`;
  await fs.writeFile(path.join(DIST_DIR, 'sitemap-index.xml'), sitemapIndexXml, 'utf8');

  // 3. Emit a single canonical sitemap index; it already references each enabled-language sitemap.
  // Keep robots.txt simple and avoid duplicate declarations for the redirected /sitemap.xml
  // and child sitemap files that are already discoverable through the index.
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${baseUrl}/sitemap-index.xml`,
    '',
  ].join('\n');
  await fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // 4. Emit Google AdSense-only ads.txt without duplicating lines
  const publicAdsPath = path.join(ROOT_DIR, 'public', 'ads.txt');
  let existingAdsTxt = '';
  try {
    existingAdsTxt = await fs.readFile(publicAdsPath, 'utf8');
  } catch {
    existingAdsTxt = '';
  }
  const mergedAdsTxt = mergeAdsTxtContent(existingAdsTxt, adsense.publisherId);
  await fs.writeFile(path.join(DIST_DIR, 'ads.txt'), mergedAdsTxt, 'utf8');

  // 4. Sync dist/404.html counts with SITE_COUNTS
  if (siteCounts) {
    const html404Path = path.join(DIST_DIR, '404.html');
    try {
      let html404 = await fs.readFile(html404Path, 'utf8');
      html404 = html404
        .replace(
          /Explore all \d+ free in-browser tools \(\d+ Core PDF Tools \+ \d+ Financial Workflows\)/,
          `Explore all ${siteCounts.totalTools} free in-browser tools (${siteCounts.coreTools} Core PDF Tools + ${siteCounts.financialWorkflows} Financial Workflows)`
        )
        .replace(/Browse All \d+ Tools/, `Browse All ${siteCounts.totalTools} Tools`);
      await fs.writeFile(html404Path, html404, 'utf8');
    } catch {
      // ignore if 404.html missing
    }
  }

  // 5. Configurable 301 redirect manifest from old host -> new baseUrl (gated when hosts differ)
  const newHost = new URL(baseUrl).hostname.toLowerCase();
  const rawOldDomain = cleanEnvValue(process.env.OLD_DOMAIN) || DEFAULT_PRODUCTION_URL;
  let oldHost = '';
  try {
    oldHost = rawOldDomain.includes('://')
      ? new URL(rawOldDomain).hostname.toLowerCase()
      : rawOldDomain.replace(/^\/+|\/+$/g, '').toLowerCase();
  } catch {
    oldHost = '';
  }

  const hostRedirectRule =
    oldHost && oldHost !== newHost
      ? {
          source: '/:path*',
          has: [{ type: 'host', value: oldHost }],
          destination: `${baseUrl}/:path*`,
          permanent: true,
        }
      : null;

  await fs.writeFile(
    path.join(DIST_DIR, 'vercel-redirects.json'),
    JSON.stringify(
      {
        active: Boolean(hostRedirectRule),
        oldHost: oldHost || null,
        targetBaseUrl: baseUrl,
        redirects: hostRedirectRule ? [hostRedirectRule] : [],
      },
      null,
      2
    ) + '\n',
    'utf8'
  );

  // Sync root vercel.json redirects ONLY when explicitly requested via SYNC_VERCEL_REDIRECT=true
  if (process.env.SYNC_VERCEL_REDIRECT === 'true') {
    const vercelJsonPath = path.join(ROOT_DIR, 'vercel.json');
    const vercelConfig = JSON.parse(await fs.readFile(vercelJsonPath, 'utf8'));
    const existingRedirects = Array.isArray(vercelConfig.redirects) ? vercelConfig.redirects : [];
    const baseRedirects = existingRedirects.filter(
      (r) => !(Array.isArray(r.has) && r.has.some((h) => h.type === 'host'))
    );
    vercelConfig.redirects = hostRedirectRule ? [...baseRedirects, hostRedirectRule] : baseRedirects;
    await fs.writeFile(vercelJsonPath, JSON.stringify(vercelConfig, null, 2) + '\n', 'utf8');
  }
}

async function run() {
  const baseUrl = resolveProductionBaseUrl();

  const templatePath = path.join(DIST_DIR, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf8');

  await fs.rm(SSR_OUT_DIR, { recursive: true, force: true });

  const resolvedBuildDate =
    cleanEnvValue(process.env.VITE_BUILD_DATE) ||
    cleanEnvValue(process.env.BUILD_DATE) ||
    new Date().toISOString().slice(0, 10);
  const resolvedBuildSha =
    cleanEnvValue(process.env.VITE_BUILD_SHA) ||
    cleanEnvValue(process.env.VERCEL_GIT_COMMIT_SHA) ||
    cleanEnvValue(process.env.BUILD_SHA) ||
    '';
  const resolvedGithubUrl = cleanEnvValue(process.env.VITE_GITHUB_URL) || '';
  const resolvedEnabledLangs =
    cleanEnvValue(process.env.VITE_ENABLED_LANGS) ||
    cleanEnvValue(process.env.ENABLED_LANGS) ||
    '';

  process.env.VITE_BUILD_DATE = resolvedBuildDate;
  if (resolvedBuildSha) process.env.VITE_BUILD_SHA = resolvedBuildSha;
  if (resolvedGithubUrl) process.env.VITE_GITHUB_URL = resolvedGithubUrl;
  if (resolvedEnabledLangs) process.env.VITE_ENABLED_LANGS = resolvedEnabledLangs;

  try {
    console.log(`[prerender] Compiling SSR bundle for static route generation (baseUrl=${baseUrl})...`);
    await fs.mkdir(SSR_OUT_DIR, { recursive: true });
    const siteConfigMetaPath = path.join(SSR_OUT_DIR, 'site-config-meta.mjs');
    await esbuildBuild({
      entryPoints: [path.join(ROOT_DIR, 'src/lib/siteConfig.ts')],
      outfile: siteConfigMetaPath,
      bundle: true,
      format: 'esm',
      platform: 'node',
      target: ['node20'],
    });
    const { getSiteConfig: getPrerenderSiteConfig } = await import(
      pathToFileURL(siteConfigMetaPath).href
    );
    const adsense = getPrerenderSiteConfig().adsense;

    const guidesCatalogMetaPath = path.join(SSR_OUT_DIR, 'guides-catalog-meta.mjs');
    await esbuildBuild({
      entryPoints: [path.join(ROOT_DIR, 'src/lib/guidesCatalog.ts')],
      outfile: guidesCatalogMetaPath,
      bundle: true,
      format: 'esm',
      platform: 'node',
      target: ['node20'],
    });
    const { PUBLISHED_GUIDES: ssrPublishedGuides = [] } = await import(
      pathToFileURL(guidesCatalogMetaPath).href
    );
    const hasPublishedGuidesFlag = ssrPublishedGuides.length > 0 ? 'true' : 'false';

    await viteBuild({
      configFile: false,
      root: ROOT_DIR,
      logLevel: 'warn',
      plugins: [ssrBrowserLibStubPlugin(), react()],
      define: {
        'import.meta.env.VITE_ADS_ENABLED': JSON.stringify(adsense.enabled ? 'true' : 'false'),
        'import.meta.env.VITE_BUILD_DATE': JSON.stringify(resolvedBuildDate),
        'import.meta.env.VITE_BUILD_SHA': JSON.stringify(resolvedBuildSha),
        'import.meta.env.VITE_GITHUB_URL': JSON.stringify(resolvedGithubUrl),
        'import.meta.env.VITE_ENABLED_LANGS': JSON.stringify(resolvedEnabledLangs),
        'import.meta.env.VITE_HAS_PUBLISHED_GUIDES': JSON.stringify(hasPublishedGuidesFlag),
      },
      resolve: {
        alias: {
          '@': ROOT_DIR,
        },
      },
      ssr: {
        // Ensure workspace dependencies are resolved smoothly in Node SSR
        noExternal: ['lucide-react', 'bidi-js'],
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
    const {
      ALL_GUIDES = [],
      BASE_CANONICAL_ROUTES,
      CANONICAL_PRERENDER_ROUTES,
      NOINDEX_PRERENDER_ROUTES = [],
      DISABLED_LANGUAGE_CODES = [],
      getSitemapRoutesByLang,
      getGuidesBuildReport,
      renderRouteToHtml,
      SITE_COUNTS,
    } = await import(serverModuleUrl);

    await verifyCoreSitemapParity(BASE_CANONICAL_ROUTES);

    for (const guide of ALL_GUIDES) {
      for (const [lang, article] of [
        ['en', guide.en],
        ['ar', guide.ar],
      ]) {
        const directAnswer = String(article.directAnswer || '').trim();
        const directAnswerWords = directAnswer.split(/\s+/).filter(Boolean).length;
        if (!directAnswer || directAnswerWords > 80) {
          throw new Error(
            `Guide "${guide.slug}" (${lang}) must have a concise directAnswer (1–80 words); found ${directAnswerWords}.`
          );
        }
        for (const section of article.sections || []) {
          if (!section.image) continue;
          const cleanName = String(section.image.filename || '').trim().replace(/^\/+/, '');
          const altText = String(section.image.alt || '').trim();
          if (!cleanName || !altText) {
            throw new Error(
              `Guide "${guide.slug}" (${lang}) section "${section.heading}" image must specify both filename and alt.`
            );
          }
          const publicImgPath = path.join(ROOT_DIR, 'public', 'guides', guide.slug, cleanName);
          try {
            await fs.access(publicImgPath);
          } catch {
            throw new Error(
              `Guide "${guide.slug}" (${lang}) references missing image file: public/guides/${guide.slug}/${cleanName}`
            );
          }
        }
      }
    }

    const seenTitles = new Map();
    const seenDescs = new Map();
    const noindexSet = new Set(NOINDEX_PRERENDER_ROUTES);
    const allRoutesToRender = [...CANONICAL_PRERENDER_ROUTES, ...NOINDEX_PRERENDER_ROUTES];

    for (const routePath of allRoutesToRender) {
      const isNoindexRoute = noindexSet.has(routePath);
      const { appHtml, head } = renderRouteToHtml(routePath);

      const h1Count = (appHtml.match(/<h1[\s>]/gi) || []).length;
      if (h1Count !== 1) {
        throw new Error(`Expected exactly 1 <h1> on route ${routePath}, found ${h1Count}`);
      }
      if (!head.title || !head.description) {
        throw new Error(`Missing SEO title/description on route ${routePath}`);
      }
      if (!isNoindexRoute && !head.canonicalHref) {
        throw new Error(`Missing canonicalHref on indexable route ${routePath}`);
      }
      if (isNoindexRoute && !head.noindex) {
        throw new Error(`Expected noindex=true on route ${routePath}`);
      }
      if (!isNoindexRoute) {
        // Editorial length checks apply to every indexable locale. Character counts
        // are warnings (not build blockers) because SERP truncation depends on pixel width.
        if (head.title.length > 60) {
          console.warn(
            `[seo-length] Title is ${head.title.length} chars (editorial target <=60) on ${routePath}: "${head.title}"`
          );
        }
        if (head.description.length > 160) {
          console.warn(
            `[seo-length] Description is ${head.description.length} chars (editorial target <=160) on ${routePath}.`
          );
        }
        const titleKey = head.title;
        const descKey = head.description;
        if (seenTitles.has(titleKey)) {
          throw new Error(
            `Duplicate <title> "${head.title}" on ${routePath} and ${seenTitles.get(titleKey)}`
          );
        }
        if (seenDescs.has(descKey)) {
          throw new Error(
            `Duplicate <meta description> on ${routePath} and ${seenDescs.get(descKey)}`
          );
        }
        seenTitles.set(titleKey, routePath);
        seenDescs.set(descKey, routePath);
      }

      const finalHtml = buildRouteHtmlDocument(
        templateHtml,
        routePath,
        appHtml,
        head,
        baseUrl,
        adsense.clientId
      );

      const headCloseIdx = finalHtml.indexOf('</head>');
      const headSegment = headCloseIdx > -1 ? finalHtml.slice(0, headCloseIdx) : finalHtml;
      const themeScriptMatch = headSegment.match(/<script\b[^>]*src=["']\/theme-init\.js["'][^>]*>/i);
      if (!themeScriptMatch) {
        throw new Error(`Missing synchronous <script src="/theme-init.js"> in <head> for route ${routePath}`);
      }
      if (/\b(async|defer)\b|type=["']module["']/i.test(themeScriptMatch[0])) {
        throw new Error(`theme-init.js must be synchronous (no async/defer/module) on route ${routePath}`);
      }
      const themeScriptPos = headSegment.indexOf(themeScriptMatch[0]);
      const firstCssMatch = headSegment.match(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/i);
      if (firstCssMatch && headSegment.indexOf(firstCssMatch[0]) < themeScriptPos) {
        throw new Error(`theme-init.js appears after CSS stylesheet on route ${routePath}`);
      }

      const outFile =
        routePath === '/'
          ? path.join(DIST_DIR, 'index.html')
          : path.join(DIST_DIR, routePath.replace(/^\//, ''), 'index.html');

      await fs.mkdir(path.dirname(outFile), { recursive: true });
      await fs.writeFile(outFile, finalHtml, 'utf8');
    }

    const sitemapRoutesByLang = getSitemapRoutesByLang();
    await emitDomainAwareDistArtifacts(
      baseUrl,
      adsense,
      SITE_COUNTS,
      sitemapRoutesByLang
    );

    const guidesBuildReport =
      typeof getGuidesBuildReport === 'function'
        ? getGuidesBuildReport(resolvedBuildDate)
        : null;
    if (guidesBuildReport) {
      await fs.writeFile(
        path.join(DIST_DIR, 'guides-build-report.json'),
        JSON.stringify(guidesBuildReport, null, 2) + '\n',
        'utf8'
      );
      console.log(
        `[guides-build-report] Published: ${guidesBuildReport.publishedCount}/${guidesBuildReport.totalGuides} (${guidesBuildReport.publishedSlugs.join(', ')})`
      );
      if (guidesBuildReport.pendingGuides.length > 0) {
        for (const pending of guidesBuildReport.pendingGuides) {
          console.log(
            `[guides-build-report] Pending (noindex, excluded from sitemap/index): ${pending.slug} -> ${pending.missingItems.join(' | ')}`
          );
        }
      }
    }

    console.log(
      `[prerender] Successfully pre-rendered ${CANONICAL_PRERENDER_ROUTES.length} indexable + ${NOINDEX_PRERENDER_ROUTES.length} noindex static routes.`
    );

    // Rebuild custom sw.ts and inject Workbox precache manifest after writing prerendered HTML files
    // so precache revisions match 100%, each canonical route resolves to its own SSR HTML,
    // and verification files / disabled language noindex pages / crawler-only assets are never precached.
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
    const builtIndexHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
    const shellAssetMatches = [...builtIndexHtml.matchAll(/\/(assets\/[^"'`\s>]+\.(?:js|css))/g)].map(
      (m) => m[1]
    );
    const appShellPatterns = Array.from(
      new Set([
        'index.html',
        'ar/index.html',
        'theme-init.js',
        'consent-init.js',
        'manifest.webmanifest',
        'icon.svg',
        'apple-touch-icon.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'pwa-maskable-512x512.png',
        'fonts/NotoSansArabic-Regular.woff2',
        'fonts/NotoSansArabic-Bold.woff2',
        ...shellAssetMatches,
      ])
    );

    const { count, size } = await injectManifest({
      swSrc: swTemplatePath,
      swDest,
      globDirectory: DIST_DIR,
      globPatterns: appShellPatterns,
      globIgnores: [
        'tesseract/**',
        'pdfjs/**',
        '**/*.wasm',
        '404.html',
        'og-image.png',
        'vercel-redirects.json',
        'guides-build-report.json',
        'google*.html',
        '**/google*.html',
        'assets/aistudio/**',
        '**/*.map',
        ...DISABLED_LANGUAGE_CODES.map((lang) => `${lang}/**`),
      ],
      maximumFileSizeToCacheInBytes: 1024 * 1024,
    });

    console.log(`[prerender] Injected app-shell sw.js precache manifest (${count} entries, ${(size / 1024 / 1024).toFixed(2)} MB).`);
  } finally {
    await fs.rm(SSR_OUT_DIR, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
