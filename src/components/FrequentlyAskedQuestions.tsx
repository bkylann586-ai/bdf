import React, { useEffect, useState } from 'react';
import { ChevronDown, ShieldCheck, Lock, ArrowRight } from 'lucide-react';
import { Link } from './Link';
import { FaqSchemaItem } from '../lib/faqSchema';
import { useTranslation } from '../lib/i18n';

export interface FrequentlyAskedQuestionsProps {
  faqs: FaqSchemaItem[];
  title?: string;
  subtitle?: string;
  sectionId?: string;
  idPrefix?: string;
  resetKey?: string;
  className?: string;
  defaultOpenAll?: boolean;
  defaultOpenIndices?: number[];
  showPrivacyBanner?: boolean;
  privacyBannerText?: string;
  privacyLinkTo?: string;
  privacyLinkLabel?: string;
}

const EMPTY_OPEN: number[] = [];

export const FrequentlyAskedQuestions: React.FC<FrequentlyAskedQuestionsProps> = ({
  faqs,
  title,
  subtitle,
  sectionId = 'faqs',
  idPrefix = 'faq',
  resetKey,
  className = 'my-8 max-w-4xl mx-auto',
  defaultOpenAll = false,
  defaultOpenIndices = [0],
  showPrivacyBanner = true,
  privacyBannerText,
  privacyLinkTo = '/privacy',
  privacyLinkLabel,
}) => {
  const { t } = useTranslation();

  const computeInitialIndices = (): number[] => {
    if (!faqs || faqs.length === 0) return EMPTY_OPEN;
    if (defaultOpenAll) return faqs.map((_, idx) => idx);
    return defaultOpenIndices.filter((idx) => idx >= 0 && idx < faqs.length);
  };

  const [openIndices, setOpenIndices] = useState<number[]>(computeInitialIndices);

  useEffect(() => {
    setOpenIndices(computeInitialIndices());
    // Reset open items cleanly when navigating between different tool pages
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, idPrefix, faqs.length, defaultOpenAll]);

  if (!faqs || faqs.length === 0) {
    return null;
  }

  const allExpanded = openIndices.length === faqs.length;

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenIndices([]);
    } else {
      setOpenIndices(faqs.map((_, idx) => idx));
    }
  };

  const headingId = `${sectionId}-heading`;
  const resolvedTitle = title || t('toolLayout.faqsTitle');
  const resolvedSubtitle = subtitle || t('faq.subtitle');
  const resolvedBannerText = privacyBannerText || t('faq.privacyBanner');
  const resolvedPrivacyLabel = privacyLinkLabel || t('faq.privacyLink');

  return (
    <section
      id={sectionId}
      aria-labelledby={headingId}
      className={className}
    >
      <div className="pq-card p-6 sm:p-8 text-start">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#D1FAE5] text-[#059669] flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id={headingId}
                className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight"
              >
                {resolvedTitle}
              </h2>
              {resolvedSubtitle && (
                <p className="text-xs sm:text-sm text-[#64748B] mt-0.5 leading-relaxed">
                  {resolvedSubtitle}
                </p>
              )}
            </div>
          </div>

          {faqs.length > 1 && (
            <button
              type="button"
              onClick={handleToggleAll}
              className="self-start sm:self-center whitespace-nowrap shrink-0 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] bg-[#EFF6FF]/70 hover:bg-[#EFF6FF] border border-[#DBEAFE] rounded-lg transition-colors"
            >
              {allExpanded ? t('faq.collapseAll') : t('faq.expandAll')}
            </button>
          )}
        </div>

        {/* Privacy & Local File Safety Assurance Strip */}
        {showPrivacyBanner && (
          <div className="mb-5 p-3.5 sm:p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start sm:items-center gap-2.5 text-xs text-[#334155]">
              <Lock className="w-4 h-4 text-[#059669] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span className="leading-relaxed">{resolvedBannerText}</span>
            </div>
            <Link
              to={privacyLinkTo}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{resolvedPrivacyLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Crawlable Semantic Accordion Items (<details>/<summary>) */}
        <div className="divide-y divide-[#E2E8F0]">
          {faqs.map((faq, idx) => {
            const isOpen = openIndices.includes(idx);
            const itemNumber = String(idx + 1).padStart(2, '0');
            const panelId = `${idPrefix}-panel-${idx + 1}`;

            return (
              <details
                key={`${idPrefix}-${idx}-${faq.question}`}
                id={`${idPrefix}-${idx + 1}`}
                open={isOpen}
                onToggle={(e) => {
                  const nextOpen = e.currentTarget.open;
                  setOpenIndices((prev) => {
                    const has = prev.includes(idx);
                    if (nextOpen && !has) return [...prev, idx];
                    if (!nextOpen && has) return prev.filter((item) => item !== idx);
                    return prev;
                  });
                }}
                className="group py-3.5 first:pt-1 last:pb-1"
              >
                <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer w-full flex items-start justify-between gap-4 py-1.5 text-start rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#2563EB]">
                  <span data-faq-question="true" className="flex items-start gap-3">
                    <span
                      className="font-mono tabular-nums text-xs font-semibold text-[#64748B] pt-0.5 shrink-0 select-none"
                      aria-hidden="true"
                    >
                      {itemNumber}
                    </span>
                    <span className="text-sm sm:text-[15px] font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors leading-snug">
                      {faq.question}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="w-4 h-4 text-[#64748B] group-hover:text-[#2563EB] shrink-0 mt-0.5 transition-transform duration-150 group-open:rotate-180 group-open:text-[#2563EB]"
                  />
                </summary>
                <div id={panelId} className="pt-2 ps-7 pe-4">
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
};
