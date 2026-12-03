import React from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { Link } from '../components/Link';
import { getSiteConfig } from '../lib/siteConfig';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

export const DmcaPage: React.FC = () => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/dmca', isAr ? 'ar' : 'en');
  const pageUrl = `${baseUrl}${localizedPath}`;
  const { operator } = getSiteConfig();

  const pageTitle = isAr
    ? 'سياسة حقوق النشر وDMCA – الإشعار القانوني | PDFQuick'
    : 'Copyright and DMCA Policy – Legal Notice | PDFQuick';
  const pageDescription = isAr
    ? 'سياسة حقوق النشر والملكية الفكرية في PDFQuick: آلية المعالجة المحلية للمستندات وكيفية إرسال إشعارات الملكية الفكرية لمحتوى الموقع.'
    : 'Copyright and intellectual property information for PDFQuick. Learn about our client-side processing model and how to submit intellectual property notices.';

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
              { name: 'حقوق النشر وDMCA', path: '/ar/dmca' },
            ]
          : [
              { name: 'Home', path: '/' },
              { name: 'Copyright & DMCA Policy', path: '/dmca' },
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
        path="/dmca"
        schema={schema}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs items={[{ label: isAr ? 'حقوق النشر وDMCA' : 'Copyright & DMCA Policy' }]} />

          <div className="pt-5 text-start">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">
              {isAr
                ? 'إشعار حقوق النشر والملكية الفكرية'
                : 'Copyright & Intellectual Property Notice'}
            </h1>
            <p className="text-xs text-[#64748B] font-mono">
              {isAr
                ? `تاريخ السريان: ${operator.effectiveDate} · سياسة الملكية الفكرية · معالجة محلية داخل المتصفح`
                : `Effective Date: ${operator.effectiveDate} · Intellectual Property Policy · In-Browser Document Processing`}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        <div className="pq-card p-6 sm:p-10 space-y-7 text-sm text-[#64748B] leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr
                ? '1. بنية المعالجة المحلية وملكية المستندات'
                : '1. Local Processing Architecture & Document Ownership'}
            </h2>
            <p>
              {isAr
                ? 'يعمل PDFQuick حصرياً كأداة ويب محلية على جانب العميل. عندما تدمج أو تقسّم أو تضغط أو تحوّل المستندات، تجري كافة العمليات داخل ذاكرة متصفحك المحلية عبر JavaScript وHTML5 Canvas.'
                : "PDFQuick operates exclusively as a client-side web utility. When you merge, split, compress, or convert documents, all processing occurs within your browser's local sandbox memory using client-side JavaScript and HTML5 Canvas."}
            </p>
            <p className="mt-2">
              <strong className="text-[#17243A]">
                {isAr
                  ? 'لا تُرسل ملفاتك أو تُرفع أو تُستضاف أو تُخزن على خوادمنا إطلاقاً.'
                  : 'Your files are never transmitted to, uploaded to, hosted on, or stored on our servers.'}
              </strong>{' '}
              {isAr
                ? 'وبناءً عليه، لا يمتلك PDFQuick ولا يفهرس ولا ينشر أي مستندات يعالجها المستخدمون، وتحتفظ وحدك بملكية وحقوق النشر الكاملة لمستنداتك.'
                : 'Consequently, PDFQuick does not possess, catalog, publish, or publicly distribute any documents processed by users. You retain full and exclusive copyright and ownership over your documents.'}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr
                ? '2. مسؤولية المستخدم عن المواد المحمية بحقوق النشر'
                : '2. User Responsibility for Copyrighted Materials'}
            </h2>
            <p>
              {isAr
                ? 'يتحمل المستخدم وحده مسؤولية التحقق من امتلاكه الحقوق القانونية أو التراخيص اللازمة لتعديل أو تحويل أو استخراج صفحات من المستندات التي يعالجها، ويُحظر استخدام الأدوات بأي شكل ينتهك حقوق الملكية الفكرية للغير.'
                : 'Users are solely responsible for ensuring they possess the legal rights, permissions, or licenses to manipulate, convert, or extract pages from documents they choose to process. PDFQuick prohibits using its utilities in any manner that infringes third-party intellectual property rights.'}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr
                ? '3. استفسارات حقوق النشر لمحتوى الموقع'
                : '3. Website Content Copyright Inquiries'}
            </h2>
            <p>
              {isAr
                ? 'إذا كنت مالك حقوق نشر أو ممثلاً مخولاً وتعتقد أن أي محتوى منشور مباشرة على موقع PDFQuick نفسه (مثل النصوص الإرشادية أو الرسومات) ينتهك حقوقك، يمكنك إرسال إشعار خطي مفصل إلى مشغّل الموقع.'
                : 'If you are a copyright owner or an authorized representative who believes that any material authored and published directly on the PDFQuick website itself (such as instructional text, custom graphics, or site copy) infringes upon your copyright, you may submit a detailed written notice to the site operator.'}
            </p>
            <div className="mt-4 p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-xs text-[#17243A] space-y-2">
              <p>
                <strong className="text-[#102A56]">
                  {isAr ? 'جهة التواصل لإشعارات حقوق النشر والإزالة:' : 'Copyright & Takedown Contact:'}
                </strong>
              </p>
              {operator.dmcaEmail ? (
                <p>
                  {isAr ? 'أرسل إشعارات حقوق النشر مباشرة إلى ' : 'Submit copyright notices directly to '}
                  <a
                    href={`mailto:${operator.dmcaEmail}`}
                    className="text-[#2563EB] underline font-semibold"
                  >
                    {operator.dmcaEmail}
                  </a>
                  {operator.legalName ? ` (${isAr ? 'عناية' : 'Attn'}: ${operator.legalName})` : ''}.
                  {operator.address
                    ? ` ${isAr ? 'العنوان البريدي' : 'Postal address'}: ${operator.address}.`
                    : ''}
                </p>
              ) : (
                <p>
                  {isAr ? (
                    <>
                      بريد إشعارات حقوق النشر المباشر بانتظار اعتماد المالك قبل الإطلاق التجاري، وتُعرض حالة التواصل الحالية في{' '}
                      <Link to="/contact" className="text-[#2563EB] underline font-semibold">
                        صفحة التواصل والدعم
                      </Link>
                      .
                    </>
                  ) : (
                    <>
                      Direct copyright notice email details are awaiting owner confirmation prior to commercial launch. Current operator contact status and guidance are published on our{' '}
                      <Link to="/contact" className="text-[#2563EB] underline font-semibold">
                        Contact &amp; Support page
                      </Link>
                      .
                    </>
                  )}
                </p>
              )}
              <p className="text-[#64748B] text-[11px]">
                {isAr
                  ? 'ملاحظة: لأن مستندات المستخدمين لا تمر عبر بنيتنا التحتية إطلاقاً، لا يمكننا الاطلاع على الملفات المحفوظة على أجهزة المستخدمين الشخصية أو حذفها.'
                  : "Please note: Because user documents never touch our infrastructure, we cannot inspect, access, delete, or remove files that reside solely on individual users' local personal devices."}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr
                ? '4. البيانات المطلوبة في إشعار محتوى الموقع'
                : '4. Required Notice Details for Site Content Claims'}
            </h2>
            <p>
              {isAr
                ? 'لأي إشعار يتعلق بمحتوى إرشادي أو أصول منشورة على الموقع، يرجى تزويدنا بالتالي:'
                : 'For any notice concerning website instructional content or site assets, please provide:'}
            </p>
            <ul className="list-disc ps-5 space-y-1.5 mt-2">
              {isAr ? (
                <>
                  <li>تحديد المصنف المحمي بحقوق النشر المدعى انتهاكه.</li>
                  <li>رابط الصفحة المحددة على موقع PDFQuick حيث يظهر المحتوى.</li>
                  <li>بيانات تواصل كافية (الاسم وبريد إلكتروني صالح) للرد عليك.</li>
                  <li>إقرار بحسن نية بأن استخدام المادة غير مصرح به من مالك الحقوق أو وكيله أو القانون.</li>
                  <li>تصريح بدقة المعلومات الواردة في الإشعار وتخويلك بالتصرف نيابةً عن مالك الحق.</li>
                </>
              ) : (
                <>
                  <li>Identification of the copyrighted work claimed to have been infringed.</li>
                  <li>Identification of the specific web page URL on PDFQuick where the material appears.</li>
                  <li>Sufficient contact information (name, valid email address) so we may respond.</li>
                  <li>
                    A clear statement that you have a good-faith belief that use of the material is not authorized by the copyright owner, its agent, or the law.
                  </li>
                  <li>
                    A statement made under penalty of perjury that the information provided in the notification is accurate.
                  </li>
                </>
              )}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-2">
              {isAr
                ? '5. الإشعارات المضادة ومهلة المراجعة'
                : '5. Counter-Notifications & Review Scope'}
            </h2>
            <p>
              {isAr
                ? 'عند استلام إشعار حقوق نشر مكتمل الأركان ويتعلق بمحتوى ثابت مستضاف على نطاق PDFQuick، يراجع مشغّل الموقع الطلب ويزيل أو يحدّث المحتوى المخالف إن ثبتت صحته خلال مدة معقولة. وإذا كنت تعتقد أن الإزالة تمت عن طريق الخطأ أو التباس الهوية، يمكنك تقديم إشعار مضاد مكتوب يتضمن تحديد الرابط المعني وتصريحاً بحسن نية وبيانات تواصلك.'
                : 'Upon receiving a complete intellectual property notice regarding static copy or assets hosted on the PDFQuick domain, the site operator reviews the claim and removes or updates verified infringing site material within a reasonable timeframe. If you believe site material was removed in error or misidentification, you may submit a written counter-notice containing the specific URL, a good-faith accuracy statement, and your contact details.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

