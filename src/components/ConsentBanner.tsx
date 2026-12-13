import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { Link } from './Link';
import {
  getCmpIntegrationStatus,
  getSavedConsentState,
  saveConsentPreference,
  type ConsentState,
} from '../lib/consent';
import { useTranslation } from '../lib/i18n';
import { getSiteConfig } from '../lib/siteConfig';
import { usePathname } from '../lib/router';
import { isToolWorkspaceRoute } from '../lib/ads/adsense';

const BANNER_COPY = {
  en: {
    title: 'Privacy & Advertising Consent (EEA / UK / Global)',
    body: 'Your PDF files are processed 100% locally in your browser and never leave your device. Choose whether to allow Google AdSense on guide and content pages (ad tools never run on PDF tool pages).',
    acceptPersonalized: 'Accept All',
    acceptNonPersonalized: 'Non-Personalized Only',
    decline: 'Decline',
    settings: 'Privacy & Consent Settings',
  },
  ar: {
    title: 'الخصوصية والموافقة على الإعلانات',
    body: 'تُعالج ملفات PDF محلياً بنسبة 100% داخل متصفحك ولا تغادر جهازك أبداً. اختر ما إذا كنت توافق على تشغيل إعلانات Google AdSense في صفحات الأدلة والمحتوى (لا تُحمَّل الإعلانات أبداً داخل صفحات الأدوات).',
    acceptPersonalized: 'قبول الكل',
    acceptNonPersonalized: 'إعلانات غير مخصّصة',
    decline: 'رفض',
    settings: 'إعدادات الخصوصية',
  },
} as const;

export const ConsentBanner: React.FC = () => {
  const { language, dir } = useTranslation();
  const pathname = usePathname();
  const isToolRoute = isToolWorkspaceRoute(pathname);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const syncVisibility = (detail?: ConsentState) => {
      if (isToolRoute) {
        setVisible(false);
        return;
      }

      const { adsense } = getSiteConfig();
      if (!adsense.isConfigured) {
        setVisible(false);
        return;
      }

      const cmpStatus = getCmpIntegrationStatus();
      if (cmpStatus.isExternalCmpActive) {
        setVisible(false);
        return;
      }

      const state = detail ?? getSavedConsentState();
      setVisible(state.updatedAt === null);
    };

    syncVisibility();

    const handleConsentUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<ConsentState | undefined>).detail;
      syncVisibility(detail);
    };

    const handleCmpStatusChange = () => {
      syncVisibility();
    };

    window.addEventListener('pdfquick:consent-updated', handleConsentUpdate);
    window.addEventListener('pdfquick:cmp-status-changed', handleCmpStatusChange);
    return () => {
      window.removeEventListener('pdfquick:consent-updated', handleConsentUpdate);
      window.removeEventListener('pdfquick:cmp-status-changed', handleCmpStatusChange);
    };
  }, [isToolRoute]);

  if (!visible || isToolRoute) return null;

  const copy = language === 'ar' ? BANNER_COPY.ar : BANNER_COPY.en;

  const handleAcceptPersonalized = () => {
    saveConsentPreference(
      {
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
        analytics_storage: 'denied',
      },
      'user_preference'
    );
    setVisible(false);
  };

  const handleAcceptNonPersonalized = () => {
    saveConsentPreference(
      {
        ad_storage: 'granted',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
      },
      'user_preference'
    );
    setVisible(false);
  };

  const handleDecline = () => {
    saveConsentPreference(
      {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
      },
      'user_preference'
    );
    setVisible(false);
  };

  return (
    <aside
      dir={dir}
      role="dialog"
      aria-label={copy.title}
      data-consent-banner="true"
      className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:end-4 sm:max-w-md z-50 bg-white/95 backdrop-blur-md border border-[#E2E8F0] rounded-2xl shadow-[0_12px_32px_rgba(16,42,86,0.12)] p-4 text-[#17243A]"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 p-2 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] text-[#2563EB] shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#102A56]">{copy.title}</h2>
            <button
              type="button"
              onClick={handleDecline}
              aria-label={copy.decline}
              className="text-[#64748B] hover:text-[#17243A] min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg hover:bg-[#F4F7FB] cursor-pointer -me-2 -mt-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{copy.body}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAcceptPersonalized}
              className="px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {copy.acceptPersonalized}
            </button>
            <button
              type="button"
              onClick={handleAcceptNonPersonalized}
              className="px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] text-xs font-semibold transition-colors cursor-pointer"
            >
              {copy.acceptNonPersonalized}
            </button>
            <button
              type="button"
              onClick={handleDecline}
              className="px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#F4F7FB] hover:bg-[#E2E8F0] text-[#17243A] border border-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
            >
              {copy.decline}
            </button>
            <Link
              to="/privacy#consent-settings"
              className="inline-flex items-center min-h-[44px] px-1 text-xs font-semibold text-[#2563EB] hover:underline ms-auto"
            >
              {copy.settings}
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
};
