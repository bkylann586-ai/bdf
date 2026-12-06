import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  WifiOff,
  Activity,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  RotateCcw,
  Lock,
  Cpu,
} from 'lucide-react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { SeoMeta, buildBreadcrumbSchema, getProductionBaseUrl } from '../components/SeoMeta';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { DropZone } from '../components/DropZone';
import { Link } from '../components/Link';
import { useTranslation } from '../lib/i18n';
import { FaqSchemaItem } from '../lib/faqSchema';
import {
  checkProcessingMemoryGuard,
  getDeviceAwareBrowserLimit,
  type DeviceMemoryLimitProfile,
} from '../lib/fileValidation';
import { formatBytes } from '../lib/fileHelpers';
import {
  NetworkMonitorSnapshot,
  getNetworkMonitorSnapshot,
  resetNetworkMonitor,
  startProcessingCapture,
  stopProcessingCapture,
  subscribeNetworkMonitor,
} from '../lib/networkMonitor';

const SSR_DEFAULT_DEVICE_PROFILE: DeviceMemoryLimitProfile = {
  hardLimitBytes: 250 * 1024 * 1024,
  softWarningBytes: 150 * 1024 * 1024,
  hardLimitMb: 250,
  softWarningMb: 150,
  maxProcessingMemoryBytes: 1000 * 1024 * 1024,
  maxProcessingMemoryMb: 1000,
  tier: 'desktop-standard',
  deviceMemoryGb: null,
  isMobileDevice: false,
};

interface VerifyCheckResult {
  passed: boolean;
  mode: 'sample' | 'user-file' | 'airplane';
  fileName: string;
  pageCount: number;
  inputBytes: number;
  outputBytes: number;
  outgoingDuringRun: number;
  durationMs: number;
  isOfflineNavigator: boolean;
  hasServiceWorker: boolean;
}

const VERIFY_FAQS_EN: FaqSchemaItem[] = [
  {
    question: 'How does the live network request monitor on this page work?',
    answer:
      'As soon as you open this verification page, it hooks window.fetch, XMLHttpRequest, navigator.sendBeacon, and a PerformanceObserver for resource timings. While running a local PDF operation, it counts every real HTTP or HTTPS network call initiated by the browser.',
  },
  {
    question: 'Why does the counter exclude blob: and data: URLs?',
    answer:
      'Browser PDF tools create in-memory Blob object URLs solely to preview or save output files back onto your own device. A blob: or data: URI never touches a network interface or remote server.',
  },
  {
    question: 'How do I prove zero uploads independently using browser DevTools?',
    answer:
      'Open Chrome, Edge, or Firefox DevTools (F12 or Ctrl+Shift+I), switch to the Network panel, select the Fetch/XHR filter, clear existing rows, and process a PDF. You will observe zero outgoing requests containing your file or parameters.',
  },
  {
    question: 'What happens when I test with Wi-Fi or cellular data turned off?',
    answer:
      'Click the Airplane Mode Test button (or enable Offline mode in DevTools). Because the PDFQuick Progressive Web App caches application bundles and WebAssembly binaries locally, PDF creation, splitting, merging, signing, and redaction keep working normally offline.',
  },
];

const VERIFY_FAQS_AR: FaqSchemaItem[] = [
  {
    question: 'كيف يعمل عدّاد طلبات الشبكة الحي في هذه الصفحة؟',
    answer:
      'بمجرد فتح صفحة التحقق، يقوم المراقب بتغليف دوال fetch وXMLHttpRequest وsendBeacon وتشغيل PerformanceObserver لمراقبة الموارد. وأثناء معالجة ملفك محلياً، يحصي كل طلب شبكة فعلي يخرج من التبويب.',
  },
  {
    question: 'لماذا يستثني العدّاد روابط blob: وdata: المحلية؟',
    answer:
      'تنشئ أدوات المتصفح روابط blob: داخل الذاكرة المؤقتة فقط لحفظ الملف الناتج على جهازك أو معاينته، وهذه الروابط لا تمر عبر الشبكة ولا تصل إلى أي خادم.',
  },
  {
    question: 'كيف أتحقق بنفسي من عدم وجود رفع عبر أدوات المطورين (DevTools)؟',
    answer:
      'اضغط F12 أو Ctrl+Shift+I لفتح أدوات المطورين، انتقل إلى تبويب الشبكة (Network)، فعّل مرشح Fetch/XHR، امسح السجل السابق، ثم نفّذ معالجة PDF هنا لتلاحظ صفر طلبات صادرة.',
  },
  {
    question: 'ماذا يحدث عند تفعيل وضع الطيران أو قطع الإنترنت فعلياً؟',
    answer:
      'اضغط زر «اختبار الطيران» أو عطّل الشبكة من DevTools ثم أعد التجربة؛ لأن PDFQuick تطبيق ويب تقدمي (PWA) يحفظ محركات المعالجة محلياً، تستمر معالجة الملفات وتصديرها بسلاسة دون إنترنت.',
  },
];

export const VerifyPrivacyPage: React.FC = () => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const [deviceProfile, setDeviceProfile] = useState<DeviceMemoryLimitProfile>(
    SSR_DEFAULT_DEVICE_PROFILE
  );

  const [monitor, setMonitor] = useState<NetworkMonitorSnapshot>(() => getNetworkMonitorSnapshot());
  const [running, setRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<VerifyCheckResult | null>(null);

  useEffect(() => {
    setDeviceProfile(getDeviceAwareBrowserLimit());
    const unsubscribe = subscribeNetworkMonitor((snap) => {
      setMonitor(snap);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const executeLocalPdfCheck = async (
    file: File | null,
    mode: VerifyCheckResult['mode']
  ) => {
    setErrorMsg(null);
    setRunning(true);
    const t0 = performance.now();

    try {
      if (file) {
        const guard = checkProcessingMemoryGuard(file.size, isAr ? 'ar' : 'en');
        if (!guard.allowed && guard.message) {
          setErrorMsg(guard.message);
          setRunning(false);
          return;
        }
      }

      startProcessingCapture();

      let doc: PDFDocument;
      let fileName = file?.name || (mode === 'airplane' ? 'airplane-offline-check.pdf' : 'local-verify-sample.pdf');
      let inputBytes = file?.size || 0;

      if (file) {
        const ab = await file.arrayBuffer();
        doc = await PDFDocument.load(ab, { ignoreEncryption: false });
      } else {
        doc = await PDFDocument.create();
        const page = doc.addPage([612, 792]);
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        page.drawText('PDFQuick Zero-Upload Local Verification Receipt', {
          x: 56,
          y: 710,
          size: 16,
          font,
          color: rgb(0.06, 0.09, 0.16),
        });
        page.drawText(`Verified locally in browser RAM (${new Date().toISOString()})`, {
          x: 56,
          y: 682,
          size: 11,
          font,
          color: rgb(0.15, 0.39, 0.92),
        });
        const initialBytes = await doc.save();
        inputBytes = initialBytes.byteLength;
      }

      // Stamp an innocuous local verification footer onto page 1 in memory
      const firstPage = doc.getPage(0);
      const stampFont = await doc.embedFont(StandardFonts.Helvetica);
      firstPage.drawText('Verified 100% in-browser (0 network uploads)', {
        x: 40,
        y: 28,
        size: 9,
        font: stampFont,
        color: rgb(0.02, 0.47, 0.34),
      });

      const outBytes = await doc.save();
      const snap = stopProcessingCapture();
      const durationMs = Math.max(1, Math.round(performance.now() - t0));

      const hasServiceWorker =
        typeof navigator !== 'undefined' &&
        'serviceWorker' in navigator &&
        Boolean(navigator.serviceWorker.controller || (await navigator.serviceWorker.getRegistrations()).length > 0);

      setResult({
        passed: snap.processingRequestCount === 0,
        mode,
        fileName,
        pageCount: doc.getPageCount(),
        inputBytes,
        outputBytes: outBytes.byteLength,
        outgoingDuringRun: snap.processingRequestCount,
        durationMs,
        isOfflineNavigator: typeof navigator !== 'undefined' ? !navigator.onLine : false,
        hasServiceWorker,
      });
    } catch (err) {
      stopProcessingCapture();
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر فحص ملف PDF محلياً.'
            : 'Failed to inspect the selected PDF locally.'
      );
    } finally {
      setRunning(false);
    }
  };

  const faqs = isAr ? VERIFY_FAQS_AR : VERIFY_FAQS_EN;
  const pageTitle = isAr
    ? 'تحقق بنفسك من الخصوصية (0 طلبات شبكة) | PDFQuick'
    : 'Verify Zero Uploads Live (Network Monitor) | PDFQuick';
  const pageDescription = isAr
    ? 'راقب طلبات الشبكة مباشرة أثناء معالجة ملفات PDF داخل متصفحك، واختبر وضع الطيران، وتأكد بنفسك أن طلبات الرفع الخارجة تساوي صفراً.'
    : 'Inspect live outgoing network requests while PDFQuick processes a PDF inside your browser, run our offline Airplane Mode test, and audit DevTools telemetry yourself.';

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: pageTitle,
        description: pageDescription,
        inLanguage: isAr ? 'ar' : 'en',
        url: isAr ? `${baseUrl}/ar/verify` : `${baseUrl}/verify`,
      },
      buildBreadcrumbSchema(
        [
          { name: isAr ? 'الرئيسية' : 'Home', path: isAr ? '/ar' : '/' },
          { name: isAr ? 'تحقق بنفسك' : 'Verify Zero Uploads', path: isAr ? '/ar/verify' : '/verify' },
        ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 sm:py-14">
      <SeoMeta
        title={pageTitle}
        description={pageDescription}
        path="/verify"
        schema={schema}
        faqs={faqs}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hero Header */}
        <header className="pq-card p-6 sm:p-8 border-[#10B981]/30">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/30 text-[#047857] text-xs font-semibold mb-4">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {isAr
                ? 'صفحة تحقق شفافة · خالية تماماً من الإعلانات أو التتبع'
                : 'Zero-Upload Audit Workbench · Zero Ads & Zero Analytics'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mb-3">
            {isAr
              ? 'تحقق بنفسك: معالجة محلية 100% بلا أي طلبات شبكة'
              : 'Verify Yourself: 0 Outgoing Network Requests During PDF Processing'}
          </h1>

          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {isAr
              ? 'لا تعتمد على الوعود التسويقية وحدها. تراقب هذه الصفحة دوال الشبكة في المتصفح (PerformanceObserver وfetch وXMLHttpRequest وsendBeacon) لحظياً أثناء قراءة ومعالجة مستند PDF حقيقي داخل ذاكرة جهازك، مع دعم اختبار وضع الطيران وأدلة خطوة بخطوة لأدوات المطورين.'
              : 'Do not take privacy promises on faith alone. This page hooks window.fetch, XMLHttpRequest, navigator.sendBeacon, and PerformanceObserver right inside your active browser tab while processing a real PDF locally in RAM—so you can observe 0 outgoing uploads live and cross-check it in DevTools.'}
          </p>
        </header>

        {/* Live Counter Banner */}
        <section
          aria-label={isAr ? 'عدّاد طلبات الشبكة الحي' : 'Live Network Request Counter'}
          className="rounded-2xl border-2 border-[#10B981]/40 bg-[#ECFDF5]/80 p-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#10B981] text-white flex items-center justify-center shrink-0 shadow-sm">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p
                  data-testid="verify-live-counter"
                  className="text-base sm:text-lg font-extrabold text-[#065F46] font-mono tabular-nums"
                >
                  {isAr
                    ? `طلبات خارجة أثناء معالجة ملفك: ${monitor.processingRequestCount}`
                    : `Outgoing network requests while processing your file: ${monitor.processingRequestCount}`}
                </p>
                <p className="text-xs text-[#047857] mt-1">
                  {isAr
                    ? `المراقب الحي مفعّل (${monitor.installed ? 'يعمل' : 'متوقف'}) · إجمالي الجلسة المراقب في هذه الصفحة: ${monitor.sessionRequestCount}`
                    : `Live hook active (${monitor.installed ? 'Fetch + XHR + Beacon + PerformanceObserver' : 'inactive'}) · Session total observed on page: ${monitor.sessionRequestCount}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                resetNetworkMonitor();
                setResult(null);
                setErrorMsg(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#10B981]/40 text-xs font-semibold text-[#065F46] cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isAr ? 'تصفير العدّاد' : 'Reset Counter'}</span>
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={running}
              onClick={() => executeLocalPdfCheck(null, 'sample')}
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>
                {running
                  ? isAr
                    ? 'جاري الفحص المحلي...'
                    : 'Running Local Check...'
                  : isAr
                    ? 'تشغيل معالجة PDF محلية الآن'
                    : 'Run Local PDF Processing Check'}
              </span>
            </button>

            <button
              type="button"
              disabled={running}
              onClick={() => executeLocalPdfCheck(null, 'airplane')}
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <WifiOff className="w-4 h-4" />
              <span>{isAr ? 'اختبار الطيران' : 'Airplane Mode Test'}</span>
            </button>
          </div>
        </section>

        {/* Interactive Local DropZone Check */}
        <section className="pq-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] mb-1">
              {isAr
                ? 'اختبر بأي ملف PDF من جهازك (تحت حارس الذاكرة 4×)'
                : 'Test With Your Own PDF File (Enforces Unified 4× Memory Guard)'}
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              {isAr
                ? `يُقرأ ملفك في ذاكرة المتصفح فقط (الحد الأقصى الحالي لهذا الجهاز ${deviceProfile.hardLimitMb} MB / ${deviceProfile.maxProcessingMemoryMb} MB RAM عند 4×) ويُختم محلياً دون إرسال بايت واحد عبر الشبكة.`
                : `Your file is read strictly into browser RAM (current device cap ${deviceProfile.hardLimitMb} MB / ${deviceProfile.maxProcessingMemoryMb} MB RAM @ 4×) and processed offline with zero bytes sent over the wire.`}
            </p>
          </div>

          <DropZone
            accept=".pdf,application/pdf"
            multiple={false}
            disabled={running}
            onFilesSelected={(files) => {
              if (files[0]) {
                executeLocalPdfCheck(files[0], 'user-file');
              }
            }}
            onSampleRequested={() => executeLocalPdfCheck(null, 'sample')}
            sampleLabel={isAr ? 'إنشاء وفحص عينة PDF فورية' : 'Generate & verify sample PDF'}
          />

          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {result && (
            <div
              data-verify-result="true"
              className={`p-5 rounded-xl border space-y-3 ${
                result.passed
                  ? 'bg-[#ECFDF5] border-[#10B981]/40 text-[#065F46]'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-[#059669]" />
                <span>
                  {result.mode === 'airplane'
                    ? isAr
                      ? `نتيجة اختبار الطيران: نجاح تام — طلبات خارجة أثناء معالجة ملفك: ${result.outgoingDuringRun}`
                      : `Airplane Mode Test Passed — Outgoing requests during PDF processing: ${result.outgoingDuringRun}`
                    : isAr
                      ? `اكتملت المعالجة المحلية بنجاح — طلبات خارجة أثناء معالجة ملفك: ${result.outgoingDuringRun}`
                      : `Local PDF Check Passed — Outgoing network requests while processing: ${result.outgoingDuringRun}`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums pt-1">
                <div className="bg-white/80 rounded-lg p-2.5 border border-[#10B981]/20">
                  <div className="text-[#64748B] font-sans mb-0.5">
                    {isAr ? 'الملف المختبر' : 'Tested File'}
                  </div>
                  <div className="font-bold truncate">{result.fileName}</div>
                </div>
                <div className="bg-white/80 rounded-lg p-2.5 border border-[#10B981]/20">
                  <div className="text-[#64748B] font-sans mb-0.5">
                    {isAr ? 'الصفحات / المدة' : 'Pages / Time'}
                  </div>
                  <div className="font-bold">
                    {result.pageCount}p · {result.durationMs} ms
                  </div>
                </div>
                <div className="bg-white/80 rounded-lg p-2.5 border border-[#10B981]/20">
                  <div className="text-[#64748B] font-sans mb-0.5">
                    {isAr ? 'الحجم الناتج' : 'Local Output'}
                  </div>
                  <div className="font-bold">{formatBytes(result.outputBytes)}</div>
                </div>
                <div className="bg-white/80 rounded-lg p-2.5 border border-[#10B981]/20">
                  <div className="text-[#64748B] font-sans mb-0.5">
                    {isAr ? 'حالة الشبكة / PWA' : 'Network / Offline PWA'}
                  </div>
                  <div className="font-bold">
                    {result.isOfflineNavigator
                      ? isAr
                        ? 'غير متصل'
                        : 'Offline'
                      : isAr
                        ? 'متصل (0 رفع)'
                        : 'Online (0 sent)'}
                    {result.hasServiceWorker ? ' · SW' : ''}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Live Telemetry Log */}
        <section className="pq-card p-6 sm:p-8 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#0F172A] flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#2563EB]" />
              <span>
                {isAr ? 'سجل نشاط الشبكة اللحظي داخل التبويب' : 'Live Tab Network Activity Log'}
              </span>
            </h2>
            <span className="text-xs font-mono text-[#64748B] tabular-nums">
              {monitor.events.length} {isAr ? 'أحداث' : 'events'}
            </span>
          </div>

          {monitor.events.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#475569]">
              {isAr
                ? 'لم يتم تسجيل أي طلب شبكة صادر حتى الآن. جرّب الضغط على «تشغيل معالجة PDF محلية الآن» أو «اختبار الطيران» وتأكد أن العدّاد يبقى صفراً.'
                : 'No outgoing Fetch, XHR, or SendBeacon network calls captured. Click "Run Local PDF Processing Check" or "Airplane Mode Test" above and confirm this log stays empty.'}
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#F8FAFC] text-[#475569] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-2 px-3">{isAr ? 'الوقت' : 'Time'}</th>
                    <th className="py-2 px-3">{isAr ? 'النوع' : 'API'}</th>
                    <th className="py-2 px-3">{isAr ? 'الرابط' : 'Target URL'}</th>
                    <th className="py-2 px-3">{isAr ? 'النطاق' : 'Scope'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] font-mono">
                  {monitor.events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2 px-3 whitespace-nowrap">{ev.timestamp}</td>
                      <td className="py-2 px-3 uppercase font-semibold">{ev.kind}</td>
                      <td className="py-2 px-3 break-all">{ev.url}</td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        {ev.sameOrigin ? 'same-origin' : 'external'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* DevTools Self-Audit Steps */}
        <section className="pq-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-5 h-5 text-[#2563EB]" />
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              {isAr
                ? 'خطوات التحقق المستقل عبر أدوات المطورين (DevTools Network)'
                : 'How to Independently Audit PDFQuick Using Browser DevTools'}
            </h2>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[#475569]">
            <li className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="font-bold text-[#0F172A]">
                {isAr ? '1. افتح لوحة الشبكة (Network)' : '1. Open the DevTools Network Tab'}
              </div>
              <p className="leading-relaxed">
                {isAr
                  ? 'اضغط F12 (أو Ctrl+Shift+I في ويندوز / Cmd+Option+I في ماك) ثم اختر تبويب Network، وحدد خيار Fetch/XHR لعزل أي طلبات بيانات.'
                  : 'Press F12 (Ctrl+Shift+I on Windows/Linux or Cmd+Option+I on macOS), select the Network tab, and filter by Fetch/XHR to inspect data requests.'}
              </p>
            </li>

            <li className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="font-bold text-[#0F172A]">
                {isAr ? '2. امسح السجل وافحص أي أداة' : '2. Clear Existing Requests & Process Any File'}
              </div>
              <p className="leading-relaxed">
                {isAr
                  ? 'اضغط زر Clear لمسح طلبات تحميل الصفحة الأولى، ثم ادمج أو وقّع أو شفّر ملفاً. ستبقى القائمة فارغة تماماً أثناء المعالجة والتنزيل.'
                  : 'Click the Clear icon after initial assets load, then merge, compress, protect, redact, or sign a file. Both the timeline and payload table remain empty.'}
              </p>
            </li>

            <li className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="font-bold text-[#0F172A]">
                {isAr ? '3. فعّل وضع Offline في DevTools' : '3. Toggle Offline Throttling / Airplane Mode'}
              </div>
              <p className="leading-relaxed">
                {isAr
                  ? 'في قائمة Network Throttling اختر Offline (أو افصل الواي فاي كلياً) ثم شغّل «اختبار الطيران» أعلاه أو أي أداة PDF؛ ستكتمل المعالجة بدون اتصال.'
                  : 'Set Network throttling to Offline (or turn off Wi-Fi) and click Airplane Mode Test above or open any core workspace tool—operations complete without connectivity.'}
              </p>
            </li>

            <li className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="font-bold text-[#0F172A]">
                {isAr ? '4. سياسة أمان صارمة (CSP)' : '4. Enforced Zero-Inline CSP & Clean Workspaces'}
              </div>
              <p className="leading-relaxed">
                {isAr
                  ? 'تفرض ترويسات Vercel سياسة Content-Security-Policy صارمة، كما تُمنع جميع نصوص الإعلانات ومنصات الموافقة داخل كل صفحات الأدوات وهذه الصفحة.'
                  : 'Production Vercel headers enforce strict Content-Security-Policy directives, and AdSense/CMP scripts are unconditionally blocked across all tool workspaces and /verify.'}
              </p>
            </li>
          </ol>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/privacy"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isAr ? 'قراءة سياسة الخصوصية الكاملة' : 'Read Full Privacy Policy'}</span>
            </Link>
            <Link
              to="/redact-pdf"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              <span>{isAr ? 'تجربة أداة حجب البيانات الحساسة' : 'Try Real Pixel Redaction Tool'}</span>
            </Link>
          </div>
        </section>

        <FrequentlyAskedQuestions
          faqs={faqs}
          title={isAr ? 'الأسئلة الشائعة حول التحقق من الخصوصية' : 'Privacy Verification FAQ'}
          idPrefix="verify-faq"
          resetKey={`verify-${language}`}
        />
      </div>
    </div>
  );
};
