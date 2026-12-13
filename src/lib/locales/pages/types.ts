// NEEDS_NATIVE_REVIEW
import type { FaqSchemaItem } from '../../faqSchema';
import type {
  ToolCapabilitiesSummary,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ToolUseCase,
} from '../../../components/ToolLayout';

export interface LocalizedToolPageContent {
  seoTitle?: string;
  seoDescription?: string;
  seoH1: string;
  directAnswerHeading: string;
  directAnswer: string;
  howToSteps: { step: string; title: string; description: string }[];
  useCases: ToolUseCase[];
  specsSummary: ToolSpecsSummary;
  capabilities: ToolCapabilitiesSummary;
  technicalIntro: string;
  technicalDetails: { title: string; content: string }[];
  troubleshooting: ToolTroubleshootingItem[];
  faqs: FaqSchemaItem[];
}

export interface LocalizedPageBundle {
  home: {
    specsBadge: string;
    specsTitle: string;
    specsSubtitle: string;
    specRamTitle: string;
    specRamDesc: string;
    specEngineTitle: string;
    specEngineDesc: string;
    specFilesTitle: string;
    specFilesDesc: string;
    specOfflineTitle: string;
    specOfflineDesc: string;
    aeoBadge: string;
    aeoHeading: string;
    aeoDirectAnswer: string;
    aeoWorkflowTitle: string;
    aeoWorkflowDesc: string;
    aeoOutputTitle: string;
    aeoOutputDesc: string;
    bankingOverviewDesc: string;
    whyCards: Array<{ title: string; desc: string }>;
    regionalStandardsTitle: string;
    regionalStandards: Array<{ badge: string; title: string; desc: string }>;
    limitsDesktopTitle: string;
    limitsDesktopLines: string[];
    limitsMobileTitle: string;
    limitsMobileLines: string[];
    schemaName: string;
    schemaDescription: string;
    schemaFeatures: string[];
    faqs: FaqSchemaItem[];
  };
  allTools: {
    pageTitle: string;
    pageDescription: string;
    seoH1: string;
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    aeoTitle: string;
    aeoSubtitle: string;
    aeoCards: Array<{ title: string; body: string }>;
    convertersHeading: string;
    convertersSubtitle: string;
    openConverterBtn: string;
    matrixTitle: string;
    matrixSubtitle: string;
    matrixHeaders: {
      tool: string;
      purpose: string;
      input: string;
      privacy: string;
      offline: string;
    };
    matrixOfflineYes: string;
    matrixRows: Record<string, { purpose: string; input: string; privacy: string }>;
    financialWorkflowsSubtitle: string;
    bankingGuidesBannerTitle: string;
    bankingGuidesBannerDesc: string;
    bankingGuidesBannerCta: string;
  };
  privacyPolicy: {
    seoTitle: string;
    seoDescription: string;
    seoH1: string;
    badge: string;
    effectiveDate: string;
    summaryHeading: string;
    summaryBody: string;
    sections: Array<{
      heading: string;
      paragraphs: string[];
      bullets?: string[];
      afterParagraph?: string;
    }>;
    consentHeading: string;
    consentBody: string;
    consentUpdatedPrefix: string;
    consentAcceptBtn: string;
    consentEssentialBtn: string;
    contactHeading: string;
    contactBody: string;
    contactEmail: string;
  };
  privacyArchitecture: {
    seoTitle: string;
    seoDescription: string;
    seoH1: string;
    badge: string;
    heroSubtitle: string;
    heroDisclaimer: string;
    pillarsHeading: string;
    pillars: Array<{
      badge: string;
      title: string;
      body: string;
      note?: string;
    }>;
    adsEnabledStatement: string;
    adsDisabledStatement: string;
    notCollectedTitle: string;
    notCollectedItems: string[];
    verifyCtaTitle: string;
    verifyCtaBody: string;
    verifyCtaBtn: string;
    githubBtn: string;
    faqsHeading: string;
    faqs: FaqSchemaItem[];
  };
  verifyPrivacy: {
    seoTitle: string;
    seoDescription: string;
    seoH1: string;
    badge: string;
    heroSubtitle: string;
    runAuditBtn: string;
    resetBtn: string;
    monitorTitle: string;
    monitorSubtitle: string;
    counterLabel: string;
    engineLabel: string;
    engineLocal: string;
    blockedLabel: string;
    readyLabel: string;
    dropTitle: string;
    dropSubtitle: string;
    dropSampleBtn: string;
    dropOrChoose: string;
    runningLabel: string;
    resultSuccessTitle: string;
    resultSuccessBody: string;
    resultWarningTitle: string;
    resultWarningBody: string;
    telemetryHeading: string;
    telemetryEmpty: string;
    tableHeaders: {
      type: string;
      endpoint: string;
      size: string;
      status: string;
    };
    devtoolsHeading: string;
    devtoolsSteps: Array<{ title: string; desc: string }>;
    archLinkLabel: string;
    policyLinkLabel: string;
    faqsHeading: string;
    faqs: FaqSchemaItem[];
  };
  landingConverters: Record<string, { helperText: string; sampleLabel: string }>;
  toolPages: Record<string, LocalizedToolPageContent>;
}
