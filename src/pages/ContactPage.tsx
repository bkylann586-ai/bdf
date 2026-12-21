import React, { useState } from 'react';
import {
  MessageSquare,
  CheckCircle2,
  Info,
  Bug,
  Copy,
  Clock,
  Mail,
  Building2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Link } from '../components/Link';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { getSiteConfig } from '../lib/siteConfig';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

export const ContactPage: React.FC = () => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const [reportData, setReportData] = useState({
    topic: 'Bug Report (File Processing Issue)',
    tool: 'Merge PDF',
    environment: '',
    details: '',
  });
  const [copied, setCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const { operator, adsense } = getSiteConfig();
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/contact', isAr ? 'ar' : 'en');
  const pageUrl = `${baseUrl}${localizedPath}`;

  const pageTitle = isAr
    ? 'التواصل والدعم الفني | PDFQuick'
    : 'Contact & Support Information | PDFQuick';
  const pageDescription = isAr
    ? 'إرشادات الدعم الفني، كيفية الإبلاغ عن أخطاء معالجة الملفات بأمان، وبيانات التواصل المتاحة لمشغّل PDFQuick.'
    : 'Support guidance, technical bug reporting instructions, and operator contact details for PDFQuick client-side PDF utilities.';

  const formatDiagnosticText = () =>
    [
      `${isAr ? 'الموضوع' : 'Topic'}: ${reportData.topic}`,
      `${isAr ? 'الأداة' : 'Tool'}: ${reportData.tool}`,
      `${isAr ? 'المتصفح / النظام' : 'Browser / OS'}: ${
        reportData.environment || (isAr ? 'غير محدد' : 'Not specified')
      }`,
      '',
      isAr ? 'التفاصيل:' : 'Details:',
      reportData.details.trim() || (isAr ? 'لم يتم إدخال تفاصيل.' : 'No details entered.'),
    ].join('\n');

  const handleCopyDiagnostic = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = formatDiagnosticText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(formatted).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    }
  };

  const handleCopyEmail = () => {
    if (!operator.supportEmail) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(operator.supportEmail).then(() => {
        setEmailCopied(true);
        setTimeout(() => setEmailCopied(false), 2500);
      });
    }
  };

  const mailtoHref = operator.supportEmail
    ? `mailto:${operator.supportEmail}?subject=${encodeURIComponent(
        `[PDFQuick] ${reportData.topic} – ${reportData.tool}`
      )}&body=${encodeURIComponent(formatDiagnosticText())}`
    : null;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage',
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
              { name: 'التواصل والدعم', path: '/ar/contact' },
            ]
          : [
              { name: 'Home', path: '/' },
              { name: 'Contact & Support', path: '/contact' },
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
        path="/contact"
        schema={schema}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs items={[{ label: isAr ? 'التواصل والدعم' : 'Contact & Support' }]} />

          <div className="pt-5 text-start">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">
              {isAr ? 'التواصل والدعم' : 'Contact & Support'}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] max-w-2xl">
              {isAr
                ? 'إرشادات الدعم، معلومات تشخيص الأعطال التقنية، والإفصاح الموثق لمشغّل أدوات PDFQuick داخل المتصفح.'
                : "Support guidance, technical troubleshooting information, and operator disclosures for PDFQuick's browser-based PDF utilities."}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Info sidebar */}
          <div className="space-y-4 text-sm text-[#64748B]">
            <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl">
              <h2 className="font-bold text-[#102A56] text-xs mb-1.5 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#2563EB]" />
                <span>{isAr ? 'بنية محلية بالكامل' : 'Client-Side Architecture'}</span>
              </h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {isAr
                  ? 'يعمل PDFQuick بالكامل داخل متصفحك دون إنشاء حسابات أو تخزين قواعد بيانات لمستندات المستخدمين على خادم خلفي.'
                  : 'PDFQuick runs entirely inside your browser without storing user accounts or document databases on a backend server.'}
              </p>
            </div>

            <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl">
              <h3 className="font-bold text-[#102A56] text-xs mb-1.5 flex items-center gap-1.5">
                <Bug className="w-4 h-4 text-amber-600" />
                <span>{isAr ? 'الإبلاغ عن مشاكل الملفات' : 'Reporting File Issues'}</span>
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {isAr
                  ? 'عند وصف مشكلة في ملف PDF، اذكر نوع المتصفح (Chrome أو Safari أو Firefox أو Edge) ونظام التشغيل ونص الخطأ الظاهر، وتجنب إرسال أي مستندات سرية.'
                  : 'When documenting an issue with a PDF file, note your browser (Chrome, Firefox, Safari, Edge), operating system, and exact error message. Never share confidential documents.'}
              </p>
            </div>

            <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl">
              <h3 className="font-bold text-[#102A56] text-xs mb-1.5 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#2563EB]" />
                <span>{isAr ? 'تذكير بالخصوصية' : 'Privacy Reminder'}</span>
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {isAr
                  ? 'تعالج أدوات PDFQuick المدعومة المستندات محلياً في ذاكرة المتصفح، ولا ترسل محتوى الملفات إلى خوادم PDFQuick لمعالجتها. وقد تتصل الصفحة بخدمات خارجية للاستضافة أو الإعلانات أو إدارة الموافقة.'
                  : "PDFQuick's supported tools process documents locally in browser memory and do not send file contents to PDFQuick servers for processing. The page may still connect to external services for hosting, advertising, or consent management."}
              </p>
            </div>
          </div>

          {/* Operator Contact Disclosure + Local Diagnostic Formatter */}
          <div className="md:col-span-2 space-y-6">
            {operator.supportEmail ? (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-[#102A56]">
                      {isAr
                        ? 'دعم المشغّل المباشر والاستفسارات القانونية'
                        : 'Direct Operator Support & Legal Inquiries'}
                    </h2>
                    <p className="text-xs text-[#17243A] leading-relaxed">
                      {isAr
                        ? 'تواصل مباشرة مع مشغّل PDFQuick عبر قناة التواصل المنشورة أدناه، وتجنب إرفاق ملفات PDF أو كشوف حسابات حساسة برسائل الدعم.'
                        : 'Reach the PDFQuick operator directly using the published contact channel below. Please avoid attaching sensitive PDFs or banking statements to support emails.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white border border-emerald-200 rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 text-[#64748B] font-semibold mb-1">
                      <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>{isAr ? 'بريد الدعم' : 'Support Email'}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={`mailto:${operator.supportEmail}`}
                        className="font-semibold text-[#2563EB] hover:underline break-all"
                      >
                        {operator.supportEmail}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-[#F4F7FB] hover:bg-[#E2E8F0] text-[#102A56] rounded-md cursor-pointer shrink-0"
                      >
                        {isAr ? (emailCopied ? 'تم النسخ' : 'نسخ') : emailCopied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  {operator.legalName && (
                    <div className="bg-white border border-emerald-200 rounded-xl p-3.5">
                      <div className="flex items-center gap-1.5 text-[#64748B] font-semibold mb-1">
                        <Building2 className="w-3.5 h-3.5 text-[#102A56]" />
                        <span>{isAr ? 'المشغّل / الناشر' : 'Operator / Publisher'}</span>
                      </div>
                      <p className="font-semibold text-[#102A56]">{operator.legalName}</p>
                    </div>
                  )}

                  {operator.address && (
                    <div className="bg-white border border-emerald-200 rounded-xl p-3.5 sm:col-span-2">
                      <div className="flex items-center gap-1.5 text-[#64748B] font-semibold mb-1">
                        <MapPin className="w-3.5 h-3.5 text-[#102A56]" />
                        <span>{isAr ? 'عنوان المراسلة' : 'Correspondence Address'}</span>
                      </div>
                      <p className="text-[#17243A]">{operator.address}</p>
                    </div>
                  )}
                </div>

                <p className="text-xs text-[#17243A] leading-relaxed">
                  {isAr ? (
                    <>
                      للتأكد بنفسك قبل التواصل من عدم إرسال أي مستند عبر الشبكة، تفضل بزيارة{' '}
                      <Link to="/verify" className="text-[#2563EB] font-semibold underline">
                        صفحة التحقق الحي من الخصوصية
                      </Link>{' '}
                      أو مراجعة{' '}
                      <Link to="/privacy" className="text-[#2563EB] font-semibold underline">
                        سياسة الخصوصية المحلية
                      </Link>
                      .
                    </>
                  ) : (
                    <>
                      Want to confirm zero document uploads before reaching out? Inspect live network activity in real time on our{' '}
                      <Link to="/verify" className="text-[#2563EB] font-semibold underline">
                        Verify Zero Uploads page
                      </Link>{' '}
                      or review our{' '}
                      <Link to="/privacy" className="text-[#2563EB] font-semibold underline">
                        Local Privacy Policy
                      </Link>
                      .
                    </>
                  )}
                </p>
              </div>
            ) : (
              <div className="bg-amber-50/75 border border-amber-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-sm font-bold text-[#102A56] mb-1.5">
                      {isAr
                        ? 'بيانات تواصل المشغّل بانتظار اعتماد المالك'
                        : 'Operator Contact Details Awaiting Owner Confirmation'}
                    </h2>
                    <p className="text-xs text-[#17243A] leading-relaxed">
                      {isAr
                        ? 'التزاماً بسياسة منع اختلاق البيانات، لا تُعرض عناوين بريد وهمية أو نماذج مراسلة صورية قبل نشر مالك الموقع بياناته المعتمدة.'
                        : 'In accordance with our strict anti-fabrication policy, no placeholder email addresses or simulated server contact forms are displayed before the site owner publishes verified details.'}
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white border border-amber-200 rounded-xl p-3">
                    <dt className="font-semibold text-[#64748B] mb-0.5">
                      {isAr ? 'بريد الدعم والخصوصية' : 'Support & Privacy Email'}
                    </dt>
                    <dd className="font-medium text-amber-900">
                      {isAr ? 'بانتظار ضبط المالك (' : 'Pending owner configuration ('}
                      <code className="text-[11px] bg-amber-100 px-1 rounded">
                        VITE_SUPPORT_EMAIL
                      </code>
                      )
                    </dd>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-xl p-3">
                    <dt className="font-semibold text-[#64748B] mb-0.5">
                      {isAr ? 'اسم المشغّل أو الجهة القانونية' : 'Legal Operator / Entity Name'}
                    </dt>
                    <dd className="font-medium text-amber-900">
                      {operator.legalName || (
                        <>
                          {isAr ? 'بانتظار اعتماد المالك (' : 'Pending owner confirmation ('}
                          <code className="text-[11px] bg-amber-100 px-1 rounded">
                            VITE_OPERATOR_NAME
                          </code>
                          )
                        </>
                      )}
                    </dd>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-xl p-3">
                    <dt className="font-semibold text-[#64748B] mb-0.5">
                      {isAr ? 'عنوان العمل / البريد' : 'Business / Postal Address'}
                    </dt>
                    <dd className="font-medium text-amber-900">
                      {operator.address || (
                        <>
                          {isAr ? 'اختياري / بانتظار إدخال المالك (' : 'Optional / pending owner input ('}
                          <code className="text-[11px] bg-amber-100 px-1 rounded">
                            VITE_OPERATOR_ADDRESS
                          </code>
                          )
                        </>
                      )}
                    </dd>
                  </div>
                  <div className="bg-white border border-amber-200 rounded-xl p-3">
                    <dt className="font-semibold text-[#64748B] mb-0.5">
                      {isAr ? 'حالة الإعلانات والشبكات التجارية' : 'Commercial Monetization Status'}
                    </dt>
                    <dd className="font-medium text-[#17243A]">
                      {isAr
                        ? adsense.isConfigured
                          ? 'Google AdSense مفعّل بعد الموافقة على صفحات المحتوى فقط (0 إعلانات داخل الأدوات)'
                          : 'لا توجد شبكات إعلانية مفعّلة حالياً'
                        : adsense.isConfigured
                          ? 'Google AdSense active post-consent on content pages only (0 ads on tool routes)'
                          : 'No advertising networks currently active'}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            <form
              onSubmit={handleCopyDiagnostic}
              className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-4"
            >
              <div>
                <h2 className="text-base font-bold text-[#102A56] mb-1">
                  {isAr
                    ? 'مساعد صياغة ملخص التشخيص (محلي فقط)'
                    : 'Diagnostic Summary Helper (Local Only)'}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {isAr
                    ? `نسّق ملخص المشكلة التقنية محلياً لنسخه إلى الحافظة${mailtoHref ? ' أو فتحه في برنامج البريد' : ''}. لا يتم إرسال أي بيانات نموذج لأي خادم.`
                    : `Format a technical issue summary locally to copy to your clipboard${mailtoHref ? ' or open in your email client' : ''}. Zero form data is sent to any backend server.`}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reportTopic"
                    className="block text-xs font-semibold text-[#17243A] mb-1.5"
                  >
                    {isAr ? 'الموضوع' : 'Topic'}
                  </label>
                  <select
                    id="reportTopic"
                    value={reportData.topic}
                    onChange={(e) => setReportData({ ...reportData, topic: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3 min-h-[42px] bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  >
                    <option value="Bug Report (File Processing Issue)">
                      {isAr ? 'بلاغ عطل (مشكلة معالجة ملف)' : 'Bug Report (File Processing Issue)'}
                    </option>
                    <option value="General Question">
                      {isAr ? 'استفسار عام' : 'General Question'}
                    </option>
                    <option value="Feature Suggestion">
                      {isAr ? 'اقتراح ميزة' : 'Feature Suggestion'}
                    </option>
                    <option value="Privacy & Consent Inquiry">
                      {isAr ? 'استفسار الخصوصية والموافقة' : 'Privacy & Consent Inquiry'}
                    </option>
                    <option value="Copyright / DMCA Inquiry">
                      {isAr ? 'استفسار حقوق النشر / DMCA' : 'Copyright / DMCA Inquiry'}
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reportTool"
                    className="block text-xs font-semibold text-[#17243A] mb-1.5"
                  >
                    {isAr ? 'أداة PDFQuick' : 'PDFQuick Tool'}
                  </label>
                  <select
                    id="reportTool"
                    value={reportData.tool}
                    onChange={(e) => setReportData({ ...reportData, tool: e.target.value })}
                    className="w-full text-xs sm:text-sm px-3 min-h-[42px] bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  >
                    <option value="Merge PDF">{isAr ? 'دمج ملفات PDF' : 'Merge PDF'}</option>
                    <option value="Split PDF">{isAr ? 'تقسيم ملف PDF' : 'Split PDF'}</option>
                    <option value="Compress PDF">{isAr ? 'ضغط ملف PDF' : 'Compress PDF'}</option>
                    <option value="Images to PDF">{isAr ? 'تحويل الصور إلى PDF' : 'Images to PDF'}</option>
                    <option value="PDF to Images">{isAr ? 'تحويل PDF إلى صور' : 'PDF to Images'}</option>
                    <option value="Rotate PDF">{isAr ? 'تدوير صفحات PDF' : 'Rotate PDF'}</option>
                    <option value="Delete PDF Pages">{isAr ? 'حذف صفحات PDF' : 'Delete PDF Pages'}</option>
                    <option value="Reorder PDF Pages">{isAr ? 'إعادة ترتيب صفحات PDF' : 'Reorder PDF Pages'}</option>
                    <option value="Add Page Numbers">{isAr ? 'ترقيم صفحات PDF' : 'Add Page Numbers'}</option>
                    <option value="Watermark PDF">{isAr ? 'إضافة علامة مائية' : 'Watermark PDF'}</option>
                    <option value="OCR PDF">{isAr ? 'التعرف الضوئي على النص OCR' : 'OCR PDF'}</option>
                    <option value="Edit PDF Metadata">{isAr ? 'تعديل البيانات الوصفية لـ PDF' : 'Edit PDF Metadata'}</option>
                    <option value="Unlock PDF">{isAr ? 'فتح قفل PDF' : 'Unlock PDF'}</option>
                    <option value="Financial PDF Form Filler">
                      {isAr ? 'تعبئة النماذج المالية PDF' : 'Financial PDF Form Filler'}
                    </option>
                    <option value="Financial Document Privacy & Redaction">
                      {isAr ? 'حجب بيانات PDF الحساسة' : 'Financial Privacy & Redaction'}
                    </option>
                    <option value="General / Website">{isAr ? 'عام / الموقع' : 'General / Website'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reportEnv"
                  className="block text-xs font-semibold text-[#17243A] mb-1.5"
                >
                  {isAr ? 'المتصفح ونظام التشغيل' : 'Browser & Operating System'}
                </label>
                <input
                  id="reportEnv"
                  type="text"
                  value={reportData.environment}
                  onChange={(e) => setReportData({ ...reportData, environment: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3 min-h-[42px] bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  placeholder={
                    isAr
                      ? 'مثال: Chrome 130 على Windows 11، أو Safari على macOS'
                      : 'e.g. Chrome 130 on Windows 11, Safari on macOS'
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="reportDetails"
                  className="block text-xs font-semibold text-[#17243A] mb-1.5"
                >
                  {isAr ? 'وصف المشكلة' : 'Issue Description'}
                </label>
                <textarea
                  id="reportDetails"
                  rows={4}
                  value={reportData.details}
                  onChange={(e) => setReportData({ ...reportData, details: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3 py-2.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  placeholder={
                    isAr
                      ? 'صف الخطوات التي قمت بها وأي رسالة خطأ ظهرت (تجنب إدخال نصوص سرية من ملفاتك)...'
                      : 'Describe the steps taken and any error message displayed (avoid including confidential file text)...'
                  }
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>
                    {isAr
                      ? copied
                        ? 'تم نسخ الملخص إلى الحافظة'
                        : 'نسخ الملخص إلى الحافظة'
                      : copied
                        ? 'Copied Summary to Clipboard'
                        : 'Copy Summary to Clipboard'}
                  </span>
                </button>
                {mailtoHref && (
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] text-xs sm:text-sm font-semibold text-[#102A56] bg-[#F4F7FB] hover:bg-[#EFF6FF] border border-[#E2E8F0] rounded-xl transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#2563EB]" />
                    <span>{isAr ? 'فتح في برنامج البريد' : 'Open in Email Client'}</span>
                  </a>
                )}
              </div>
            </form>

            {/* Quick Local Troubleshooting Checklist */}
            <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-bold text-[#102A56]">
                {isAr
                  ? 'قائمة فحص سريع قبل إرسال بلاغ عطل'
                  : 'Quick Pre-Report Troubleshooting Checklist'}
              </h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {isAr
                  ? 'بما أن كافة العمليات تتم داخل متصفحك عبر WebAssembly وHTML5 Canvas، تحل الخطوات التالية معظم مشاكل المعالجة فوراً دون تدخل خارجي:'
                  : 'Because all PDF operations execute inside your browser using WebAssembly and HTML5 Canvas, checking these three items resolves most document issues locally:'}
              </p>
              <ul className="list-disc ps-5 space-y-2 text-xs text-[#17243A] leading-relaxed">
                <li>
                  <strong>{isAr ? 'الملفات المحمية بكلمة مرور:' : 'Password-protected PDFs:'}</strong>{' '}
                  {isAr
                    ? 'إذا ظهر تنبيه أن المستند مشفّر، افتح أداة «فتح قفل PDF» أولاً لفك التشفير محلياً بكلمة المرور الصحيحة قبل الدمج أو الضغط أو الحجب.'
                    : 'If you see an encryption notice, use our local Unlock PDF tool first with the document password before merging, compressing, or redacting.'}
                </li>
                <li>
                  <strong>{isAr ? 'الحدود الآمنة لذاكرة المتصفح:' : 'Browser RAM limits on mobile devices:'}</strong>{' '}
                  {isAr
                    ? 'الوثائق الكبيرة جداً أو الصفحات الممسوحة بدقة تفوق 300 DPI قد تستهلك ذاكرة تبويب الهاتف؛ اختر دقة متوسطة أو قسّم المستند إلى دفعات أصغر.'
                    : 'Oversized scans or high-DPI blueprints can approach mobile tab memory caps; lower output scale or split multi-hundred-page packets into smaller batches.'}
                </li>
                <li>
                  <strong>{isAr ? 'دعم العربية وخطوط RTL:' : 'Arabic RTL text & font rendering:'}</strong>{' '}
                  {isAr
                    ? 'في التعرف الضوئي OCR ونماذج المالية، اختر اللغة العربية (ara) أو الإنجليزية + العربية لضمان تشكيل الحروف وتضمين خط Noto Sans Arabic بالكامل.'
                    : 'For OCR and Financial Worksheets containing Arabic script, select Arabic (ara) or English + Arabic so RTL shaping and Noto Sans Arabic fonts embed properly.'}
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

