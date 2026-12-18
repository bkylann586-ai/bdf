import React, { useEffect, useRef, useState } from 'react';
import { getSiteConfig } from '../lib/siteConfig';
import { usePathname } from '../lib/router';
import { getSavedConsentState, type ConsentState } from '../lib/consent';
import { hasResolvedAdConsent, isAdEligibleRoute } from '../lib/ads/adsense';

export type AdPlacement =
  | 'home-between-groups'
  | 'pre-footer'
  | 'inline';

interface AdPlaceholderProps {
  className?: string;
  format?: 'horizontal' | 'rectangle';
  adSlot?: string;
  placement?: AdPlacement;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export const AdPlaceholder: React.FC<AdPlaceholderProps> = ({
  className = '',
  format = 'horizontal',
  adSlot,
  placement = 'inline',
}) => {
  const pathname = usePathname();
  const { adsense } = getSiteConfig();
  const resolvedAdSlot = adSlot || (placement === 'home-between-groups' ? adsense.homeAdSlot : null);
  const pushedRef = useRef(false);
  const [consented, setConsented] = useState(false);

  const canRenderAdRoute = isAdEligibleRoute(pathname);

  useEffect(() => {
    setConsented(hasResolvedAdConsent(getSavedConsentState()));
    const handleConsentUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<ConsentState>).detail || getSavedConsentState();
      setConsented(hasResolvedAdConsent(detail));
    };
    window.addEventListener('pdfquick:consent-updated', handleConsentUpdate);
    return () => {
      window.removeEventListener('pdfquick:consent-updated', handleConsentUpdate);
    };
  }, []);

  useEffect(() => {
    if (
      !canRenderAdRoute ||
      !consented ||
      !adsense.isConfigured ||
      !adsense.clientId ||
      !resolvedAdSlot ||
      pushedRef.current
    ) {
      return;
    }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense initialization errors if blocked or deferred
    }
  }, [canRenderAdRoute, consented, adsense.isConfigured, adsense.clientId, resolvedAdSlot]);

  // Never render ad containers inside tool workspaces, 404/disabled pages, before consent, or without explicit slot ID
  if (!canRenderAdRoute || !consented || !adsense.isConfigured || !adsense.clientId || !resolvedAdSlot) {
    return null;
  }

  return (
    <aside
      data-ad-placement={placement}
      className={`relative z-0 isolate overflow-hidden my-8 mx-auto w-full max-w-4xl border border-[#E2E8F0] bg-[#F4F7FB] rounded-2xl p-4 flex flex-col items-center justify-center text-center ${
        format === 'horizontal' ? 'min-h-[100px]' : 'min-h-[250px]'
      } ${className}`}
      aria-label="Advertisement"
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] mb-2">
        Advertisement
      </span>
      <ins
        className="adsbygoogle block w-full"
        data-ad-client={adsense.clientId}
        data-ad-slot={resolvedAdSlot}
        data-ad-format={format === 'horizontal' ? 'horizontal' : 'rectangle'}
        data-full-width-responsive="true"
      />
    </aside>
  );
};
