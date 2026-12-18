import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { TOOLS } from '../lib/toolsCatalog';
import { LANDING_CONVERTER_LINKS, getLocalizedConverterName } from '../lib/landingConvertersMeta';
import { SITE_COUNTS } from '../lib/siteCounts';
import { Link } from './Link';
import { BrandMark } from './BrandMark';
import { getLocalizedToolMeta, useTranslation } from '../lib/i18n';
import { getSiteConfig } from '../lib/siteConfig';

// Keep this client-side navigation flag aligned with the currently approved guide catalog.
// The SSR prerenderer independently derives its route/sitemap list from PUBLISHED_GUIDES.
const HAS_PUBLISHED_GUIDES = true;

export const Footer: React.FC = () => {
  const { t, language } = useTranslation();
  const { operator, githubUrl, buildInfo } = getSiteConfig();

  return (
    <footer className="bg-gradient-to-b from-[#0F172A] to-[#102A56] text-slate-300 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white group">
              <BrandMark variant="dark" size="sm" />
              <span className="text-lg font-extrabold tracking-tight">
                PDF<span className="text-[#60A5FA]">Quick</span>
              </span>
            </Link>
            <p className="text-xs text-slate-300/90 leading-relaxed">
              {t('footer.description')}
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#34D399] font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#10B981]" />
              <span>{t('footer.zeroStorage')}</span>
            </div>
          </div>

          {/* Tools Links */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {t('footer.pdfTools')} ({SITE_COUNTS.coreTools})
            </h2>
            <ul className="space-y-2">
              {TOOLS.map((tool) => {
                const localized = getLocalizedToolMeta(tool, t);
                return (
                  <li key={tool.id}>
                    <Link
                      to={tool.path}
                      className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                    >
                      {localized.name}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  to="/tools"
                  className="hover:text-white transition-colors text-xs font-semibold text-[#60A5FA]"
                >
                  {t('footer.viewAll')} ({SITE_COUNTS.totalTools})
                </Link>
              </li>
              <li className="pt-2.5 border-t border-white/10">
                <Link
                  to="/banking-finance"
                  className="hover:text-white transition-colors text-xs font-semibold text-[#34D399]"
                >
                  {t('tools.cat.bankingTab')}
                </Link>
              </li>
              <li>
                <Link
                  to="/banking/us-banks"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.usBankGuide')}
                </Link>
              </li>
              <li>
                <Link
                  to="/banking/financial-pdf-form-filler"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('banking.formFillerTitle')}
                </Link>
              </li>
              <li>
                <Link
                  to="/redact-pdf"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('nav.redactPdf')}
                </Link>
              </li>
              <li>
                <Link
                  to="/banking/financial-templates"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.financialTemplates')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Company */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {t('footer.legal')}
            </h2>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/about"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.about')}
                </Link>
              </li>
              <li>
                <Link
                  to="/how-we-protect-privacy"
                  data-testid="footer-privacy-arch-link"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.privacyArch')}
                </Link>
              </li>
              {(language === 'en' || language === 'ar') && HAS_PUBLISHED_GUIDES && (
                <li>
                  <Link
                    to="/guides"
                    data-testid="footer-guides-link"
                    className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                  >
                    {t('footer.guides')}
                  </Link>
                </li>
              )}
              <li>
                <Link
                  to="/privacy"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.privacy')}
                </Link>
              </li>
              <li>
                <Link
                  to="/verify"
                  className="hover:text-[#34D399] transition-colors text-xs font-semibold text-[#34D399]"
                >
                  {t('nav.verify')}
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.terms')}
                </Link>
              </li>
              <li>
                <Link
                  to="/dmca"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.dmca')}
                </Link>
              </li>
              <li>
                <Link
                  to="/licenses"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.licenses')}
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                >
                  {t('footer.contact')}
                </Link>
              </li>
              {githubUrl && (
                <li>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="footer-github-link"
                    className="hover:text-[#60A5FA] transition-colors text-xs font-semibold text-slate-200"
                  >
                    {t('footer.githubRepo')}
                  </a>
                </li>
              )}
              {operator.supportEmail && (
                <li>
                  <a
                    href={`mailto:${operator.supportEmail}`}
                    className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300 break-all"
                  >
                    {operator.supportEmail}
                  </a>
                </li>
              )}
              <li className="pt-2.5 border-t border-white/10">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-1.5">
                  {t('footer.formatConverters')}
                </span>
              </li>
              {LANDING_CONVERTER_LINKS.map((entry) => (
                <li key={entry.id}>
                  <Link
                    to={entry.tool.path}
                    className="hover:text-[#60A5FA] transition-colors text-xs text-slate-300"
                  >
                    {getLocalizedConverterName(entry, language)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Security & Browser Execution Notice */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">
              {t('footer.browserNotice')}
            </h2>
            <p className="text-xs text-slate-300/90 leading-relaxed">
              {t('footer.browserDetails')}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t('footer.publicDeviceNotice')}
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <p>
              © {new Date().getFullYear()} PDFQuick{operator.legalName ? ` · ${operator.legalName}` : ''}. {t('footer.allRights')}
            </p>
            {buildInfo.isConfigured && (
              <span
                data-testid="footer-build-fingerprint"
                className="font-mono text-[11px] text-slate-300"
                title={buildInfo.commitSha || buildInfo.buildDate || undefined}
              >
                · {t('footer.buildPrefix')}{' '}
                {[buildInfo.shortSha, buildInfo.buildDate].filter(Boolean).join(' · ')}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/how-we-protect-privacy" className="hover:text-white transition-colors">
              {t('footer.privacyArchitectureShort')}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/privacy" className="hover:text-white transition-colors">
              {t('footer.privacy')}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/privacy#consent-settings" className="hover:text-white transition-colors">
              {t('footer.consentSettings')}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/terms" className="hover:text-white transition-colors">
              {t('footer.terms')}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/dmca" className="hover:text-white transition-colors">
              {t('footer.dmca')}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/licenses" className="hover:text-white transition-colors">
              {t('footer.licensesShort')}
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/contact" className="hover:text-white transition-colors">
              {t('footer.contact')}
            </Link>
            {githubUrl && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
