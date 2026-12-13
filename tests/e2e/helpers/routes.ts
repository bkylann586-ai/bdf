export const BASE_ROUTES = [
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
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/dmca',
  '/licenses',
] as const;

export const NOINDEX_COMPARE_BASE_ROUTES = [
  '/compare/pdfquick-vs-ilovepdf',
  '/compare/pdfquick-vs-smallpdf',
  '/compare/pdfquick-vs-pdf24',
] as const;

export const TOOL_WORKSPACE_BASE_ROUTES = [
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
  '/redact-pdf',
  '/banking/financial-pdf-form-filler',
  '/verify',
] as const;

export const CONTENT_SAMPLE_ROUTES = [
  '/',
  '/tools',
  '/banking-finance',
  '/banking/us-banks',
  '/how-we-protect-privacy',
  '/compare/pdfquick-vs-ilovepdf',
  '/privacy',
  '/ar',
  '/ar/banking-finance',
  '/ar/banking/us-banks',
  '/ar/how-we-protect-privacy',
  '/ar/privacy',
] as const;

export function toArRoute(baseRoute: string): string {
  return baseRoute === '/' ? '/ar' : `/ar${baseRoute}`;
}

export const ALL_66_ROUTES: string[] = [
  ...BASE_ROUTES,
  ...BASE_ROUTES.map(toArRoute),
];

export const NOINDEX_COMPARE_ROUTES: string[] = [
  ...NOINDEX_COMPARE_BASE_ROUTES,
  ...NOINDEX_COMPARE_BASE_ROUTES.map(toArRoute),
];

export const ALL_60_ROUTES = ALL_66_ROUTES;

export const ALL_TOOL_WORKSPACE_ROUTES: string[] = [
  ...TOOL_WORKSPACE_BASE_ROUTES,
  ...TOOL_WORKSPACE_BASE_ROUTES.map(toArRoute),
];
