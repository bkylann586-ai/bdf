import React from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { Link } from '../components/Link';
import { getSiteConfig } from '../lib/siteConfig';
import { SITE_COUNTS } from '../lib/siteCounts';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

export const TermsPage: React.FC = () => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/terms', isAr ? 'ar' : 'en');
  const pageUrl = `${baseUrl}${localizedPath}`;
  const { operator, adsense } = getSiteConfig();

  const pageTitle = isAr
    ? 'شروط الاستخدام – الاتفاقية القانونية | PDFQuick'
    : 'Terms of Use – Legal Agreement | PDFQuick';
  const pageDescription = isAr
    ? 'شروط الاستخدام واتفاقية الخدمة لأدوات PDFQuick في المتصفح. أحكام واضحة لملكية المستخدم لمستنداته واستخدام الأدوات المحلية.'
    : 'Terms of Use and service agreement for PDFQuick online PDF utilities. Plain terms governing usage of our client-side software tools.';

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: pageTitle,
        url: pageUrl,
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        description: pageDescription,
      },
      buildBreadcrumbSchema(
        isAr
          ? [
              { name: 'الرئيسية', path: '/ar' },
              { name: 'شروط الاستخدام', path: '/ar/terms' },
            ]
          : [
              { name: 'Home', path: '/' },
              { name: 'Terms of Use', path: '/terms' },
            ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SeoMeta
        title={pageTitle}
        description={pageDescription}
        path="/terms"
        schema={schema}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs items={[{ label: isAr ? 'شروط الاستخدام' : 'Terms of Use' }]} />

          <div className="pt-5 text-start">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">
              {isAr ? 'شروط الاستخدام' : 'Terms of Use'}
            </h1>
            <p className="text-xs text-[#64748B] font-mono">
              {isAr
                ? `آخر تحديث: ${operator.effectiveDate} · شروط الخدمة المعتمدة`
                : `Last Updated: ${operator.effectiveDate} · Governing Service Terms`}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        <div className="pq-card p-6 sm:p-10 space-y-7 text-sm text-[#64748B] leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr ? '1. الموافقة على الشروط' : '1. Agreement to Terms'}
            </h2>
            <p>
              {isAr
                ? 'بوصولك إلى موقع PDFQuick واستخدامك للخدمة، فإنك توافق على الالتزام بشروط الاستخدام هذه. إذا لم توافق على أي جزء من هذه الشروط، يرجى التوقف عن استخدام الخدمة.'
                : 'By accessing and using PDFQuick (the "Service"), you agree to be bound by these Terms of Use. If you do not agree with any part of these terms, you should not access or use the Service.'}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr ? '2. الاستخدام المسموح وترخيص الأدوات' : '2. Permitted Use & Software License'}
            </h2>
            <p>
              {isAr
                ? 'يمنحك PDFQuick ترخيصاً شخصياً غير حصري وغير قابل للتحويل وقابلاً للإلغاء للوصول إلى أدوات الويب المحلية واستخدامها لأغراض معالجة المستندات الشخصية والأكاديمية والتجارية المشروعة.'
                : 'PDFQuick grants you a personal, non-exclusive, non-transferable, revocable license to access and use the client-side utilities provided on this website for lawful personal, academic, and business document processing tasks.'}
            </p>
            <p className="mt-2">
              {isAr
                ? `تعمل جميع الأدوات الـ ${SITE_COUNTS.totalTools} (${SITE_COUNTS.coreTools} أداة أساسية و${SITE_COUNTS.financialWorkflows} مسارات للنماذج المالية والحجب) محلياً داخل متصفحك دون فرض اشتراكات مدفوعة أو وضع علامات مائية إلزامية، ولا يتدخل الموقع في الملفات المحمية بكلمات مرور إلا عند إدخالك كلمة المرور الصحيحة محلياً داخل أداة فتح قفل PDF.`
                : `All ${SITE_COUNTS.totalTools} browser utilities (${SITE_COUNTS.coreTools} core PDF utilities plus ${SITE_COUNTS.financialWorkflows} financial document workflows) run locally inside your browser with no paid subscriptions or forced watermarks, and password-protected documents are decrypted strictly in local memory when you supply the authorized password in Unlock PDF.`}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr
                ? '3. ملكية المستندات وحقوق الملكية الفكرية'
                : '3. User Document Ownership & Intellectual Property'}
            </h2>
            <p>
              {isAr
                ? 'تحتفظ وحدك بالملكية الكاملة والحقوق الفكرية لجميع المستندات والملفات والصور والبيانات التي تعالجها باستخدام PDFQuick. ونظراً لأن المعالجة تتم محلياً داخل متصفحك، لا يستحوذ الموقع على ملفاتك ولا يطالب بأي حقوق عليها.'
                : 'You retain full, exclusive copyright and ownership over all documents, files, graphics, and data processed using PDFQuick. Because processing occurs entirely within your local browser runtime, PDFQuick does not take possession of, claim any intellectual property in, or license any rights to your files.'}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr ? '4. مسؤوليات المستخدم والاستخدام المقبول' : '4. User Responsibilities & Acceptable Conduct'}
            </h2>
            <p>{isAr ? 'توافق على عدم استخدام الخدمة من أجل:' : 'You agree not to use the Service:'}</p>
            <ul className="list-disc ps-5 space-y-1.5 mt-2">
              {isAr ? (
                <>
                  <li>معالجة مستندات بالمخالفة لأي قانون محلي أو دولي أو حقوق ملكية فكرية سارية.</li>
                  <li>محاولة تجاوز أو تعطيل خصائص الأمان أو التداخل مع عمل الموقع.</li>
                  <li>نشر برمجيات ضارة أو فيروسات مضمنة داخل ملفات مخصّصة للاستغلال.</li>
                </>
              ) : (
                <>
                  <li>
                    To process documents in violation of any applicable local, state, national, or international law or intellectual property rights.
                  </li>
                  <li>
                    To attempt to circumvent, disable, or interfere with security features of the website.
                  </li>
                  <li>
                    To distribute malicious code, viruses, or exploit payloads embedded in crafted documents.
                  </li>
                </>
              )}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr ? '5. إخلاء المسؤولية عن الضمانات' : '5. Disclaimer of Warranties'}
            </h2>
            <p>
              {isAr
                ? 'تُقدَّم الخدمة «كما هي» و«حسب التوافر» دون أي ضمانات صريحة أو ضمنية، بما في ذلك الضمانات الضمنية للصلاحية لغرض معين أو عدم الانتهاك.'
                : 'THE SERVICE IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT.'}
            </p>
            <p className="mt-2">
              {isAr
                ? 'لا يضمن PDFQuick تلبية جميع المتطلبات الخاصة أو خلو المعالجة من الأخطاء في كل ملف PDF غير قياسي أو تالف، لذا يُنصح دائماً بمراجعة الملف الناتج مع إبقاء النسخة الأصلية سليمة على جهازك.'
                : 'PDFQuick does not warrant that the Service will meet your specific requirements, that document processing will be uninterrupted or error-free, or that all document formatting, form fields, and annotations will be reconstructed identically across unusual or non-standard PDF specifications.'}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr ? '6. حدود المسؤولية' : '6. Limitation of Liability'}
            </h2>
            <p>
              {isAr
                ? 'إلى أقصى حد يسمح به القانون، لا يتحمل PDFQuick أو مطوروه أو مشغّلوه أي مسؤولية عن أي أضرار غير مباشرة أو عرضية أو تبعية، بما في ذلك فقدان البيانات أو تعطل الأعمال الناشئ عن استخدام الخدمة.'
                : 'TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL PDFQUICK, ITS DEVELOPERS, OR OPERATORS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING WITHOUT LIMITATION, LOSS OF DATA, DOCUMENT CORRUPTION, OR BUSINESS INTERRUPTION ARISING OUT OF YOUR USE OF THE SERVICE.'}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr ? '7. تعديل الشروط' : '7. Changes to Terms'}
            </h2>
            <p>
              {isAr
                ? 'نحتفظ بالحق في تحديث شروط الاستخدام هذه أو تعديل نطاق الأدوات المجانية المتاحة في أي وقت بما يعكس التحسينات التقنية أو المتطلبات القانونية. وتُنشر جميع التعديلات على هذه الصفحة مع تحديث تاريخ السريان أعلاه، ويُعدّ استمرارك في استخدام الموقع بعد نشر التحديثات موافقة منك على الشروط المعدّلة.'
                : 'We reserve the right to update these Terms of Use or refine available free utilities at any time to reflect technical improvements or legal requirements. Updates take effect when posted on this page with a revised effective date above, and continued use of the site after changes are published constitutes acceptance of the updated terms.'}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              {isAr ? '8. شفافية المشغّل والإشعارات الحاكمة' : '8. Operator Transparency & Governing Notices'}
            </h2>
            <div className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-xs text-[#17243A] space-y-2">
              <p>
                <strong>{isAr ? 'المشغّل / الجهة القانونية:' : 'Operator / Legal Entity:'}</strong>{' '}
                {operator.legalName || (isAr ? 'ناشر مستقل يدير موقع PDFQuick' : 'Independent publisher operating PDFQuick')}
              </p>
              <p>
                <strong>{isAr ? 'حالة الإعلانات (Google AdSense):' : 'Advertising Status (Google AdSense):'}</strong>{' '}
                {adsense.isConfigured
                  ? isAr
                    ? 'مفعّل ومهيأ بعد الموافقة على صفحة المحتوى المؤهلة فقط (/how-we-protect-privacy و/ar/how-we-protect-privacy). تبقى الصفحة الرئيسية والأدلة البنكية والمقالات الإرشادية والصفحات القانونية وجميع أدوات PDF وصفحة /verify خالية من الإعلانات.'
                    : 'Configured and active post-consent on the allowlisted content page only (/how-we-protect-privacy and /ar/how-we-protect-privacy). The homepage, banking guides, guide articles, legal pages, all PDF tool workspaces, and /verify stay ad-free.'
                  : isAr
                    ? 'الإعلانات غير مفعّلة حالياً. وعند تهيئتها وتفعيلها لاحقاً، تقتصر حالياً على صفحة المحتوى المؤهلة فقط (/how-we-protect-privacy و/ar/how-we-protect-privacy) بعد حسم الموافقة، وتبقى بقية الصفحات وجميع الأدوات وصفحة /verify خالية من الإعلانات.'
                    : 'Advertising is currently disabled. If configured and enabled later, it is restricted to the allowlisted content page only (/how-we-protect-privacy and /ar/how-we-protect-privacy) post-consent; all other pages, PDF tool workspaces, and /verify stay ad-free.'}
              </p>
              {operator.jurisdiction && (
                <p>
                  <strong>{isAr ? 'الاختصاص القضائي:' : 'Governing Jurisdiction:'}</strong>{' '}
                  {operator.jurisdiction}
                </p>
              )}
              <p>
                <strong>{isAr ? 'التواصل الإداري:' : 'Administrative Contact:'}</strong>{' '}
                {operator.supportEmail ? (
                  <a
                    href={`mailto:${operator.supportEmail}`}
                    className="text-[#2563EB] underline font-semibold"
                  >
                    {operator.supportEmail}
                  </a>
                ) : (
                  <Link to="/contact" className="text-[#2563EB] underline font-semibold">
                    {isAr ? 'صفحة التواصل والدعم' : 'Contact & Support page'}
                  </Link>
                )}
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

