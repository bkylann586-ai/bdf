import React from 'react';
import { Cpu, Code2, Lock, ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { Link } from '../components/Link';
import { LocalSecurityIllustration } from '../components/illustrations/PdfIllustrations';
import { getSiteConfig } from '../lib/siteConfig';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

export const AboutPage: React.FC = () => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/about', isAr ? 'ar' : 'en');
  const pageUrl = `${baseUrl}${localizedPath}`;
  const { operator, adsense } = getSiteConfig();

  const pageTitle = isAr
    ? 'حول PDFQuick – أدوات معالجة المستندات داخل المتصفح'
    : 'About PDFQuick – Client-Side Document Utilities';
  const pageDescription = isAr
    ? 'تعرّف على كيفية معالجة PDFQuick لملفات PDF مباشرة داخل متصفحك باستخدام WebAssembly وJavaScript مع حفظ سرية مستنداتك بالكامل.'
    : 'Learn how PDFQuick processes PDF files directly in your web browser using modern WebAssembly and JavaScript, preserving document confidentiality.';

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationSchema(baseUrl, isAr),
      {
        '@type': 'AboutPage',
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
              { name: 'حول PDFQuick', path: '/ar/about' },
            ]
          : [
              { name: 'Home', path: '/' },
              { name: 'About PDFQuick', path: '/about' },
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
        path="/about"
        schema={schema}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs items={[{ label: isAr ? 'حول PDFQuick' : 'About PDFQuick' }]} />

          <div className="pt-5 text-start">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] block mb-2">
              {isAr ? 'مهمتنا' : 'Our Mission'}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-4">
              {isAr ? 'حول PDFQuick' : 'About PDFQuick'}
            </h1>
            <p className="text-base text-[#475569] leading-relaxed max-w-2xl">
              {isAr
                ? 'بُني PDFQuick على قناعة تقنية واضحة: يجب أن تتم عمليات PDF والمستندات المالية الأساسية على جهاز المستخدم نفسه، وليس على خادم بعيد.'
                : "PDFQuick was built with a clear technical conviction: basic PDF and financial document operations should happen on the user's machine, not on a remote server."}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        <div className="pq-card p-6 sm:p-10 space-y-8 text-sm text-[#0F172A] leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3 flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#2563EB]" />
              {isAr ? 'مشكلة مواقع PDF التقليدية' : 'The Problem with Traditional PDF Websites'}
            </h2>
            <p className="text-[#475569]">
              {isAr
                ? 'تتطلب العديد من مواقع تحويل PDF عبر الإنترنت رفع ملفاتك إلى خوادم سحابية بعيدة. وبمجرد رفعها، تستقر كشوف الحسابات البنكية والعقود القانونية والإقرارات الضريبية والإيصالات الخاصة على بنية تحتية خارجية. وحتى عند الوعد بالحذف التلقائي، يضيف النقل والتخزين المؤقت مخاطر خصوصية غير ضرورية.'
                : 'Many online PDF converters require you to upload your files to remote cloud servers. Once uploaded, your confidential financial statements, legal contracts, tax forms, and private receipts sit on external infrastructure. Even when services advertise automatic deletion, data transit and temporary storage introduce unnecessary privacy risks.'}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#7C3AED]" />
              {isAr
                ? 'بنيتنا التقنية: تنفيذ محلي كامل داخل المتصفح'
                : 'Our Architecture: In-Browser Client-Side Execution'}
            </h2>
            <div className="my-4 p-2 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <LocalSecurityIllustration />
            </div>
            <p className="text-[#475569]">
              {isAr
                ? 'أصبحت المتصفحات الحديثة بيئات تنفيذ متقدمة. بالاعتماد على HTML5 Canvas وWebAssembly ومكتبات JavaScript القياسية (مثل pdf-lib وPDF.js وTesseract.js)، يعالج PDFQuick المستندات مباشرة داخل ذاكرة حاسوبك أو هاتفك الذكي.'
                : "Modern web browsers are capable execution environments. Leveraging HTML5 Canvas, WebAssembly, and standard-compliant JavaScript libraries (including pdf-lib, PDF.js, and Tesseract.js), PDFQuick compiles and manipulates documents directly within your computer or smartphone's memory."}
            </p>
            <p className="mt-3 font-semibold text-[#0F172A]">
              {isAr ? 'عند إسقاط أي ملف في PDFQuick:' : 'When you drop a file onto PDFQuick:'}
            </p>
            <ul className="list-disc ps-5 space-y-1.5 mt-2 text-[#475569]">
              {isAr ? (
                <>
                  <li>
                    <strong className="text-[#0F172A]">تتم معالجة محتوى المستند محلياً:</strong> تعالج الأدوات المدعومة ملف PDF داخل المتصفح ولا ترسل محتواه إلى خوادم PDFQuick لمعالجة المستندات.
                  </li>
                  <li>
                    <strong className="text-[#0F172A]">بلا طوابير انتظار على الخوادم:</strong> تتم المعالجة بسرعة عتاد جهازك مباشرة.
                  </li>
                  <li>
                    <strong className="text-[#0F172A]">تحرير تلقائي للذاكرة:</strong> تُمسح المخازن المؤقتة فور انتهاء العملية أو إغلاق علامة التبويب.
                  </li>
                  <li>
                    <strong className="text-[#0F172A]">عمل كامل دون إنترنت (PWA):</strong> بعد التثبيت أو التخزين المؤقت الأولي، تعمل أدوات PDF الأساسية حتى عند انقطاع الشبكة بالكامل.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <strong className="text-[#0F172A]">PDF content is processed locally:</strong> Supported tools process the selected PDF in your browser and do not send its contents to PDFQuick document-processing servers.
                  </li>
                  <li>
                    <strong className="text-[#0F172A]">No server queues:</strong> Processing runs at your device&apos;s native hardware speed without queue wait times.
                  </li>
                  <li>
                    <strong className="text-[#0F172A]">Automatic memory reclamation:</strong> Temporary memory buffers are cleared when operations finish or when you close the tab.
                  </li>
                  <li>
                    <strong className="text-[#0F172A]">Offline PWA support:</strong> Once cached or installed on desktop or mobile, core PDF utilities continue operating reliably without internet access.
                  </li>
                </>
              )}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#0F172A] mb-3 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-[#10B981]" />
              {isAr ? 'تقنيات مفتوحة المصدر وموثوقة' : 'Open, Maintained Technologies'}
            </h2>
            <p className="text-[#475569]">
              {isAr
                ? 'يعتمد PDFQuick على مكونات متصفح مفتوحة المصدر وموثوقة:'
                : 'PDFQuick relies on established, maintained open-source browser components:'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                <h3 className="font-bold text-[#2563EB] text-xs">pdf-lib</h3>
                <p className="text-xs text-[#475569] mt-1">
                  {isAr
                    ? 'يتولى تحليل تدفقات PDF ومعالجة شجرة الصفحات والدمج والتقسيم وإخراج الحجب وتعديل البيانات الوصفية محلياً.'
                    : 'Handles binary stream parsing, page tree manipulation, lossless object merging, splitting, redaction output, and metadata synthesis.'}
                </p>
              </div>
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                <h3 className="font-bold text-[#7C3AED] text-xs">PDF.js</h3>
                <p className="text-xs text-[#475569] mt-1">
                  {isAr
                    ? 'محرك عرض PDF القياسي لتصيير الصفحات والمعاينات عالية الدقة بسلاسة داخل Web Worker مخصص.'
                    : 'The standard-compliant PDF rendering engine executing vector rasterization cleanly inside a dedicated Web Worker.'}
                </p>
              </div>
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                <h3 className="font-bold text-[#047857] text-xs">Tesseract.js (OCR)</h3>
                <p className="text-xs text-[#475569] mt-1">
                  {isAr
                    ? 'محرك التعرف الضوئي على الحروف عبر WebAssembly يُحمّل كسولاً مع تخزين حزم اللغات محلياً للعمل دون اتصال.'
                    : 'Lazy-loaded WebAssembly optical character recognition engine with local language assets cached in browser storage for offline OCR.'}
                </p>
              </div>
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                <h3 className="font-bold text-[#B45309] text-xs">JSZip &amp; HTML5 Canvas</h3>
                <p className="text-xs text-[#475569] mt-1">
                  {isAr
                    ? 'تصيير دقيق عبر Canvas وضغط أرشيفات ZIP داخل المتصفح لتنزيل مجموعات الصور ونتائج التقسيم.'
                    : 'Sub-pixel canvas rasterization and browser-side DEFLATE packaging for multi-page image sets and split PDF ZIP downloads.'}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#102A56] mb-3">
              {isAr ? 'الشفافية ونموذج العمل' : 'Transparency & Business Model'}
            </h2>
            <p className="text-[#475569]">
              {isAr ? (
                <>
                  يتاح PDFQuick مجاناً دون اشتراكات أو علامات مائية مفروضة أو تسجيل حسابات، مع معالجة كاملة داخل المتصفح تحافظ على خصوصية المستندات الحساسة.{' '}
                  {adsense.isConfigured
                    ? 'ولضمان بقاء المنصة مجانية، قد تظهر إعلانات Google AdSense فقط على صفحة المحتوى المؤهلة حالياً (/how-we-protect-privacy و/ar/how-we-protect-privacy) بعد حسم موافقة الخصوصية، بينما تبقى الصفحة الرئيسية والأدلة البنكية والمقالات الإرشادية والصفحات القانونية وجميع صفحات أدوات PDF وصفحة /verify خالية من أي إعلانات أو متتبعات.'
                    : 'لا يشغّل PDFQuick حالياً أي شبكات إعلانية مهيأة، وإذا فُعّلت مستقبلاً فستقتصر حالياً على صفحة المحتوى المؤهلة (/how-we-protect-privacy و/ar/how-we-protect-privacy) بعد حسم موافقة الخصوصية، بينما تبقى الصفحة الرئيسية والأدلة البنكية والمقالات الإرشادية والصفحات القانونية وجميع صفحات الأدوات وصفحة /verify خالية من الإعلانات.'}{' '}
                  نحن لا نبيع بيانات المستخدمين ولا نرفع مستنداتهم أبداً، ويمكنك التأكد بنفسك من غياب أي طلبات شبكة صادرة أثناء المعالجة عبر صفحة التحقق التقني.
                </>
              ) : (
                <>
                  PDFQuick is free to use without subscriptions, forced watermarks, or user account registrations, keeping sensitive documents processed locally inside your browser.{' '}
                  {adsense.isConfigured
                    ? 'To keep the platform free, clearly labeled Google AdSense ads may load only on the currently allowlisted content page (/how-we-protect-privacy and /ar/how-we-protect-privacy) after privacy consent is resolved, while the homepage, banking guides, guide articles, legal pages, every interactive PDF tool workspace, and /verify stay free of ads and external trackers.'
                    : 'Currently, PDFQuick runs without configured advertising networks. If advertising is enabled later, it is currently restricted to the allowlisted content page (/how-we-protect-privacy and /ar/how-we-protect-privacy) after privacy consent is resolved, while the homepage, banking guides, guide articles, legal pages, interactive tool workspaces, and /verify remain ad-free.'}{' '}
                  We never sell user data, never upload documents, and you can inspect network behavior yourself on the verification page.
                </>
              )}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#102A56] mb-3">
              {isAr ? 'شفافية الناشر والمشغّل' : 'Publisher & Operator Transparency'}
            </h2>
            <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-5 text-xs space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 border-b border-[#E2E8F0] pb-2">
                <span className="font-semibold text-[#475569]">
                  {isAr ? 'الجهة القانونية / المشغّل:' : 'Legal Entity / Operator:'}
                </span>
                <span className="font-semibold text-[#102A56]">
                  {operator.legalName || (isAr ? 'ناشر مستقل يدير موقع PDFQuick' : 'Independent publisher operating PDFQuick')}
                </span>
              </div>
              <div
                className={`flex flex-col sm:flex-row sm:justify-between gap-1 ${
                  operator.address ? 'border-b border-[#E2E8F0] pb-2' : ''
                }`}
              >
                <span className="font-semibold text-[#475569]">
                  {isAr ? 'بريد الدعم والإدارة:' : 'Support & Administrative Email:'}
                </span>
                <span className="font-medium text-[#17243A]">
                  {operator.supportEmail ? (
                    <a
                      href={`mailto:${operator.supportEmail}`}
                      className="text-[#2563EB] hover:underline font-semibold"
                    >
                      {operator.supportEmail}
                    </a>
                  ) : (
                    <Link to="/contact" className="text-[#2563EB] hover:underline font-semibold">
                      {isAr ? 'صفحة التواصل والدعم' : 'Contact & Support'}
                    </Link>
                  )}
                </span>
              </div>
              {operator.address && (
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="font-semibold text-[#475569]">
                    {isAr ? 'عنوان المراسلة:' : 'Correspondence Address:'}
                  </span>
                  <span className="font-medium text-[#17243A]">{operator.address}</span>
                </div>
              )}
            </div>
            <p className="mt-3 text-xs text-[#475569]">
              {isAr ? (
                <>
                  تتوفر إرشادات استكشاف الأخطاء وحالة بيانات التواصل الكاملة في صفحة{' '}
                  <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
                    التواصل والدعم
                  </Link>
                  .
                </>
              ) : (
                <>
                  Full technical troubleshooting instructions and operator contact status are maintained on our{' '}
                  <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
                    Contact &amp; Support page
                  </Link>
                  .
                </>
              )}
            </p>
          </section>

          <div className="pt-6 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/privacy"
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
            >
              <span>
                {isAr
                  ? 'اقرأ سياسة الخصوصية وإعدادات الموافقة'
                  : 'Read our Privacy Policy & Consent Settings'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/tools"
                className="text-xs font-semibold text-[#0F172A] hover:text-[#2563EB]"
              >
                {isAr ? 'استكشف الأدوات ←' : 'Explore Tools →'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

