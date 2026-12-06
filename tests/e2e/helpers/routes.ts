export const BASE_ROUTES = [
  '/',
  '/tools',
  '/merge-pdf',
  '/split-pdf',
  '/compress-pdf',
  '/images-to-pdf',
  '/pdf-to-images',
  '/rotate-pdf',
  '/delete-pdf-pages',
  '/reorder-pdf-pages',
  '/add-page-numbers',
  '/watermark-pdf',
  '/ocr-pdf',
  '/edit-pdf-metadata',
  '/unlock-pdf',
  '/protect-pdf',
  '/sign-pdf',
  '/banking-finance',
  '/banking/us-banks',
  '/banking/us-banks/chase',
  '/banking/us-banks/bank-of-america',
  '/banking/us-banks/wells-fargo',
  '/banking/us-banks/citi',
  '/banking/us-banks/us-bank',
  '/banking/financial-templates',
  '/banking/financial-pdf-form-filler',
  '/redact-pdf',
  '/verify',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/dmca',
] as const;

export const TOOL_WORKSPACE_BASE_ROUTES = [
  '/merge-pdf',
  '/split-pdf',
  '/compress-pdf',
  '/images-to-pdf',
  '/pdf-to-images',
  '/rotate-pdf',
  '/delete-pdf-pages',
  '/reorder-pdf-pages',
  '/add-page-numbers',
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
  '/banking/us-banks/chase',
  '/privacy',
  '/ar',
  '/ar/banking-finance',
  '/ar/privacy',
] as const;

export function toArRoute(baseRoute: string): string {
  return baseRoute === '/' ? '/ar' : `/ar${baseRoute}`;
}

export const ALL_66_ROUTES: string[] = [
  ...BASE_ROUTES,
  ...BASE_ROUTES.map(toArRoute),
];

export const ALL_60_ROUTES = ALL_66_ROUTES;

export const ALL_TOOL_WORKSPACE_ROUTES: string[] = [
  ...TOOL_WORKSPACE_BASE_ROUTES,
  ...TOOL_WORKSPACE_BASE_ROUTES.map(toArRoute),
];
