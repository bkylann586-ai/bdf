/**
 * Single source of truth for PDFQuick tool and guide counts across UI, metadata, FAQs, and SSR.
 * Model: 13 core PDF tools + 2 financial workflows = 15 tools; 8 banking workflow guides.
 */
export const SITE_COUNTS = {
  coreTools: 13,
  financialWorkflows: 2,
  totalTools: 15,
  bankingGuides: 8,
  usBankGuides: 5,
  financialTemplates: 5,
} as const;
