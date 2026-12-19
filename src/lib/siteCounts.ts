/**
 * Single source of truth for PDFQuick tool and guide counts across UI, metadata, FAQs, and SSR.
 * Model: 23 core PDF tools + 2 financial workflows = 25 tools; 8 banking workflow guides and 12 practical PDF guides.
 */
export const SITE_COUNTS = {
  coreTools: 23,
  financialWorkflows: 2,
  totalTools: 25,
  bankingGuides: 8,
  practicalGuides: 12,
  usBankGuides: 5,
  financialTemplates: 5,
} as const;
