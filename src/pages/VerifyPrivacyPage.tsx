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
  Github,
} from 'lucide-react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { SeoMeta, buildBreadcrumbSchema, getProductionBaseUrl } from '../components/SeoMeta';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { DropZone } from '../components/DropZone';
import { Link } from '../components/Link';
import { useLocalizedPages, useTranslation } from '../lib/i18n';
import { getLanguageMeta } from '../lib/i18nConfig';
import { toLocalizedPath } from '../lib/router';
import { getSiteConfig } from '../lib/siteConfig';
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
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from '../lib/workers/workerClient';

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
  externalDuringRun: number;
  totalDuringRun: number;
  workerCallsObserved: number;
  executedInWorker: boolean;
  durationMs: number;
  isOfflineNavigator: boolean;
  hasServiceWorker: boolean;
}

const VERIFY_FAQS_EN: FaqSchemaItem[] = [
  {
    question: 'How does the live network monitor on this page observe both the tab and Web Workers?',
    answer:
      'While this verification page is open, it wraps window.fetch, XMLHttpRequest, navigator.sendBeacon, PerformanceObserver resource entries, and fetch/XHR/sendBeacon inside Web Workers spawned from the page. Any non-blob/non-data call observed during the check is logged and counted live.',
  },
  {
    question: 'Why does the counter exclude blob: and data: URLs?',
    answer:
      'Browser PDF tools create in-memory Blob object URLs solely to preview or save output files back onto your own device. A blob: or data: URI never leaves your device over HTTP or HTTPS.',
  },
  {
    question: 'How do I verify behavior independently using browser DevTools?',
    answer:
      'Open Chrome, Edge, or Firefox DevTools (F12 or Ctrl+Shift+I), switch to the Network panel (which captures requests from both pages and Web Workers), clear existing rows, and run a PDF tool. You can inspect every request directly in the browser.',
  },
  {
    question: 'What happens when I test with Wi-Fi or cellular data turned off?',
    answer:
      'Click the Airplane Mode Test button (or enable Offline mode in DevTools) after visiting and running a tool once online. Because the PDFQuick Progressive Web App precaches the app shell and caches tool engines and WebAssembly modules on demand, previously used workflows continue running locally in your browser.',
  },
];

const VERIFY_FAQS_AR: FaqSchemaItem[] = [
  {
    question: 'كيف يراقب عدّاد الشبكة هذه الصفحة وخيوط Web Workers معاً؟',
    answer:
      'عند فتح صفحة التحقق، يقوم المراقب بتغليف fetch وXMLHttpRequest وsendBeacon وPerformanceObserver على مستوى الصفحة، كما يغلّف fetch وXHR وsendBeacon داخل كل Web Worker ويُرسل أي طلبات مرصودة فوراً إلى العدّاد الحي في الصفحة.',
  },
  {
    question: 'لماذا يستثني العدّاد روابط blob: وdata: المحلية؟',
    answer:
      'تنشئ أدوات المتصفح روابط blob: داخل الذاكرة المؤقتة فقط لحفظ الملف الناتج على جهازك أو معاينته، وهذه الروابط لا تمر عبر الشبكة ولا تُرسل إلى أي خادم.',
  },
  {
    question: 'كيف أتحقق بنفسي عبر أدوات المطورين (DevTools)؟',
    answer:
      'اضغط F12 أو Ctrl+Shift+I لفتح أدوات المطورين، انتقل إلى تبويب الشبكة (Network) الذي يعرض طلبات التبويب وكل Web Worker، امسح السجل السابق، ثم نفّذ معالجة PDF لمراجعة كل نشاط الشبكة مباشرة.',
  },
  {
    question: 'ماذا يحدث عند تفعيل وضع الطيران أو قطع الإنترنت فعلياً؟',
    answer:
      'اضغط زر «اختبار الطيران» أو عطّل الشبكة من DevTools بعد فتح الأداة وتشغيلها مرة واحدة متصلاً بالإنترنت؛ لأن PDFQuick يخزّن الهيكل الأساسي مسبقاً ويحفظ محركات المعالجة عند الطلب، تستمر الأدوات المستخدمة مسبقاً في العمل محلياً دون اتصال.',
  },
];

export const VerifyPrivacyPage: React.FC = () => {
  const { t, language } = useTranslation();
  const localizedPages = useLocalizedPages();
  const vp = localizedPages?.verifyPrivacy;
  const isAr = language === 'ar';
  const langMeta = getLanguageMeta(language);
  const baseUrl = getProductionBaseUrl();
  const { githubUrl } = getSiteConfig();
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
        const guard = checkProcessingMemoryGuard(file.size, language);
        if (!guard.allowed && guard.message) {
          setErrorMsg(guard.message);
          setRunning(false);
          return;
        }
      }

      startProcessingCapture();

      const fileName =
        file?.name ||
        (mode === 'airplane' ? 'airplane-offline-check.pdf' : 'local-verify-sample.pdf');
      let inputBytes = file?.size || 0;
      let outputBytes = 0;
      let pageCount = 1;
      let executedInWorker = false;
      let reportedWorkerCount = 0;

      if (typeof Worker !== 'undefined') {
        executedInWorker = true;
        const workerFileItem = file
          ? sanitizeProcessingFileForWorker({
              id: `verify-${Date.now()}`,
              file,
              name: file.name,
              size: file.size,
              type: file.type,
            })
          : undefined;

        const workerResult = await runPdfWorkerTask(
          {
            action: 'verify',
            fileItem: workerFileItem,
            mode,
          },
          {
            onWorkerRequestCount: (cnt) => {
              reportedWorkerCount = cnt;
            },
          }
        );

        inputBytes = workerResult.originalSize ?? inputBytes;
        outputBytes = workerResult.fileSize;
        pageCount = workerResult.pageCount ?? 1;
      } else {
        let doc: PDFDocument;
        if (file) {
          const ab = await file.arrayBuffer();
          doc = await PDFDocument.load(ab, { ignoreEncryption: false });
        } else {
          doc = await PDFDocument.create();
          const page = doc.addPage([612, 792]);
          const font = await doc.embedFont(StandardFonts.HelveticaBold);
          page.drawText('PDFQuick Local Verification Receipt', {
            x: 56,
            y: 710,
            size: 16,
            font,
            color: rgb(0.06, 0.09, 0.16),
          });
          const initialBytes = await doc.save();
          inputBytes = initialBytes.byteLength;
        }

        const firstPage = doc.getPage(0);
        const stampFont = await doc.embedFont(StandardFonts.Helvetica);
        firstPage.drawText('Verified locally in Browser RAM', {
          x: 40,
          y: 28,
          size: 9,
          font: stampFont,
          color: rgb(0.02, 0.47, 0.34),
        });

        const outBytes = await doc.save();
        outputBytes = outBytes.byteLength;
        pageCount = doc.getPageCount();
      }

      const snap = stopProcessingCapture();
      const durationMs = Math.max(1, Math.round(performance.now() - t0));

      const hasServiceWorker =
        typeof navigator !== 'undefined' &&
        'serviceWorker' in navigator &&
        Boolean(
          navigator.serviceWorker.controller ||
            (await navigator.serviceWorker.getRegistrations()).length > 0
        );

      const workerCallsObserved = Math.max(reportedWorkerCount, snap.workerRequestCount);

      setResult({
        passed: snap.processingExternalRequestCount === 0,
        mode,
        fileName,
        pageCount,
        inputBytes,
        outputBytes,
        externalDuringRun: snap.processingExternalRequestCount,
        totalDuringRun: snap.processingRequestCount,
        workerCallsObserved,
        executedInWorker,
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

  const faqs = vp?.faqs?.length ? vp.faqs : isAr ? VERIFY_FAQS_AR : VERIFY_FAQS_EN;
  const pageTitle =
    vp?.seoTitle ||
    (isAr
      ? 'تحقق بنفسك من الخصوصية ومراقبة الشبكة | PDFQuick'
      : 'Verify Local Processing – Network Monitor | PDFQuick');
  const pageDescription =
    vp?.seoDescription ||
    (isAr
      ? 'راقب طلبات الشبكة في الصفحة وداخل كل Web Worker أثناء معالجة ملفات PDF داخل متصفحك، واختبر وضع الطيران مع خطوات DevTools.'
      : 'Monitor live network calls from this tab and Web Workers while PDFQuick processes PDFs locally, then run an offline Airplane Mode check.');
  const verifyPath = toLocalizedPath('/verify', language);
  const homePath = toLocalizedPath('/', language);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: pageTitle,
        description: pageDescription,
        inLanguage: langMeta.schemaInLanguage,
        url: `${baseUrl}${verifyPath}`,
      },
      buildBreadcrumbSchema(
        [
          {
            name: vp ? t('breadcrumbs.home') : isAr ? 'الرئيسية' : 'Home',
            path: homePath,
          },
          {
            name: vp ? vp.seoH1 : isAr ? 'تحقق بنفسك' : 'Verify Zero Uploads',
            path: verifyPath,
          },
        ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="bg-[var(--pq-bg-subtle)] min-h-screen py-10 sm:py-14">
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#10B981]/30 text-[#047857] dark:text-emerald-300 text-xs font-semibold mb-4">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {vp
                ? vp.badge
                : isAr
                  ? 'صفحة تحقق شفافة · مستبعدة بالكامل من الإعلانات ومنصات الموافقة'
                  : 'Transparent Verification Bench · Excluded from Ads & CMP'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--pq-text)] tracking-tight mb-3">
            {vp
              ? vp.seoH1
              : isAr
                ? 'تحقق بنفسك: مراقبة طلبات الشبكة داخل الصفحة والـ Workers'
                : 'Verify Yourself: Live Tab & Web Worker Network Monitor'}
          </h1>

          <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
            {vp
              ? vp.heroSubtitle
              : isAr
                ? 'تراقب هذه الصفحة دوال fetch وXMLHttpRequest وsendBeacon وPerformanceObserver على مستوى الصفحة وداخل كل Web Worker لحظياً أثناء معالجة ملف PDF داخل ذاكرة متصفحك، مع إمكانية تشغيل اختبار الطيران والتحقق مباشرة من DevTools.'
                : 'This page instruments fetch, XMLHttpRequest, sendBeacon, and PerformanceObserver on both the active tab and spawned Web Workers while processing a real PDF in browser memory—so you can inspect observed requests live alongside DevTools.'}
          </p>
        </header>

        {/* Live Counter Banner */}
        <section
          aria-label={vp ? vp.monitorTitle : isAr ? 'عدّاد طلبات الشبكة الحي' : 'Live Network Request Counter'}
          className={`rounded-2xl border-2 p-6 shadow-sm ${
            monitor.processingExternalRequestCount === 0
              ? 'border-[#10B981]/40 bg-[#ECFDF5]/80 dark:bg-emerald-950/35'
              : 'border-amber-400 bg-amber-50 dark:bg-amber-950/35'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-11 h-11 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm ${
                  monitor.processingExternalRequestCount === 0 ? 'bg-[#10B981]' : 'bg-amber-600'
                }`}
              >
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p
                  data-testid="verify-live-counter"
                  className="text-base sm:text-lg font-extrabold text-[#065F46] dark:text-emerald-200 font-mono tabular-nums"
                >
                  {monitor.processingExternalRequestCount === 0
                    ? vp
                      ? `${vp.counterLabel}: 0`
                      : isAr
                        ? 'لم يُرصد أي طلب خارجي من هذه الصفحة أثناء المعالجة (0)'
                        : 'No outgoing external requests detected from this page during processing (0)'
                    : vp
                      ? `${vp.counterLabel}: ${monitor.processingExternalRequestCount}`
                      : isAr
                        ? `تم رصد ${monitor.processingExternalRequestCount} طلب/طلبات خارجية من هذه الصفحة أثناء المعالجة`
                        : `Detected ${monitor.processingExternalRequestCount} outgoing external request(s) from this page during processing`}
                </p>
                <p
                  data-testid="verify-worker-counter"
                  className="text-xs text-[#047857] dark:text-emerald-300 mt-1"
                >
                  {vp
                    ? `${vp.monitorSubtitle} · ${vp.engineLabel}: ${vp.engineLocal} · Worker: ${monitor.workerRequestCount} · Total: ${monitor.sessionRequestCount}`
                    : isAr
                      ? `المراقب الحي مفعّل (التبويب + كل Web Worker: Fetch وXHR وSendBeacon وPerformanceObserver) · طلبات نفس المصدر أثناء المعالجة: ${monitor.processingSameOriginRequestCount} · طلبات Workers المرصودة: ${monitor.workerRequestCount} · إجمالي الجلسة: ${monitor.sessionRequestCount}`
                      : `Live monitor active (Tab + Web Workers: Fetch, XHR, SendBeacon & PerformanceObserver) · Same-origin calls during run: ${monitor.processingSameOriginRequestCount} · Worker calls observed: ${monitor.workerRequestCount} · Session total: ${monitor.sessionRequestCount}`}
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
              className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] rounded-xl bg-[var(--pq-card)] hover:bg-[var(--pq-bg-subtle)] border border-[#10B981]/40 text-xs font-semibold text-[#065F46] dark:text-emerald-200 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{vp ? vp.resetBtn : isAr ? 'تصفير العدّاد' : 'Reset Counter'}</span>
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
                  ? vp
                    ? vp.runningLabel
                    : isAr
                      ? 'جاري الفحص المحلي...'
                      : 'Running Local Check...'
                  : vp
                    ? vp.runAuditBtn
                    : isAr
                      ? 'تشغيل معالجة PDF محلية الآن'
                      : 'Run Local PDF Processing Check'}
              </span>
            </button>

            <button
              type="button"
              disabled={running}
              onClick={() => executeLocalPdfCheck(null, 'airplane')}
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <WifiOff className="w-4 h-4" />
              <span>
                {vp ? 'Offline / Airplane' : isAr ? 'اختبار الطيران' : 'Airplane Mode Test'}
              </span>
            </button>
          </div>
        </section>

        {/* Interactive Local DropZone Check */}
        <section className="pq-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[var(--pq-text)] mb-1">
              {vp
                ? vp.dropTitle
                : isAr
                  ? 'اختبر بأي ملف PDF من جهازك (تحت حارس الذاكرة 4×)'
                  : 'Test With Your Own PDF File (Enforces Unified 4× Memory Guard)'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--pq-text-muted)]">
              {vp
                ? `${vp.dropSubtitle} (${deviceProfile.hardLimitMb} MB / ${deviceProfile.maxProcessingMemoryMb} MB RAM @ 4×)`
                : isAr
                  ? `يُقرأ ملفك في ذاكرة المتصفح والـ Web Worker فقط (الحد الأقصى الحالي لهذا الجهاز ${deviceProfile.hardLimitMb} MB / ${deviceProfile.maxProcessingMemoryMb} MB RAM عند 4×) ويُختم محلياً.`
                  : `Your file is read into browser and Web Worker RAM only (current device cap ${deviceProfile.hardLimitMb} MB / ${deviceProfile.maxProcessingMemoryMb} MB RAM @ 4×) and stamped locally.`}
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
            sampleLabel={
              vp
                ? vp.dropSampleBtn
                : isAr
                  ? 'إنشاء وفحص عينة PDF فورية'
                  : 'Generate & verify sample PDF'
            }
          />

          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs sm:text-sm text-red-700 dark:text-red-200 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {result && (
            <div
              data-verify-result="true"
              className={`p-5 rounded-xl border space-y-3 ${
                result.passed
                  ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#10B981]/40 text-[#065F46] dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-950 dark:text-amber-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-[#059669] dark:text-emerald-400" />
                <span>
                  {vp
                    ? result.passed
                      ? vp.resultSuccessTitle
                      : `${vp.resultWarningTitle} (${result.externalDuringRun})`
                    : result.passed
                      ? result.mode === 'airplane'
                        ? isAr
                          ? `نتيجة اختبار الطيران${result.executedInWorker ? ' (Web Worker)' : ''}: لم يُرصد أي طلب خارجي من هذه الصفحة أثناء المعالجة (${result.externalDuringRun})`
                          : `Airplane Mode Test Complete${result.executedInWorker ? ' (Web Worker)' : ''}: No outgoing external requests detected from this page during processing (${result.externalDuringRun})`
                        : isAr
                          ? `اكتملت المعالجة المحلية${result.executedInWorker ? ' (Web Worker)' : ''}: لم يُرصد أي طلب خارجي من هذه الصفحة أثناء المعالجة (${result.externalDuringRun})`
                          : `Local PDF Check Complete${result.executedInWorker ? ' (Web Worker)' : ''}: No outgoing external requests detected from this page during processing (${result.externalDuringRun})`
                      : isAr
                        ? `رصد المراقب ${result.externalDuringRun} طلبات خارجية أثناء التشغيل`
                        : `Monitor observed ${result.externalDuringRun} external request(s) during this run`}
                </span>
              </div>

              {vp && (
                <p className="text-xs leading-relaxed">
                  {result.passed ? vp.resultSuccessBody : vp.resultWarningBody}
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums pt-1">
                <div className="bg-[var(--pq-card)] rounded-lg p-2.5 border border-[#10B981]/20">
                  <div className="text-[var(--pq-text-muted)] font-sans mb-0.5">
                    {vp ? vp.tableHeaders.endpoint : isAr ? 'الملف المختبر' : 'Tested File'}
                  </div>
                  <div className="font-bold truncate">{result.fileName}</div>
                </div>
                <div className="bg-[var(--pq-card)] rounded-lg p-2.5 border border-[#10B981]/20">
                  <div className="text-[var(--pq-text-muted)] font-sans mb-0.5">
                    {vp ? vp.tableHeaders.size : isAr ? 'الصفحات / المدة' : 'Pages / Time'}
                  </div>
                  <div className="font-bold">
                    {result.pageCount}p · {result.durationMs} ms
                  </div>
                </div>
                <div className="bg-[var(--pq-card)] rounded-lg p-2.5 border border-[#10B981]/20">
                  <div className="text-[var(--pq-text-muted)] font-sans mb-0.5">
                    {vp ? vp.tableHeaders.type : isAr ? 'طلبات خارجية / Worker' : 'External / Worker'}
                  </div>
                  <div className="font-bold">
                    {result.externalDuringRun} ext · {result.workerCallsObserved} wrk
                  </div>
                </div>
                <div className="bg-[var(--pq-card)] rounded-lg p-2.5 border border-[#10B981]/20">
                  <div className="text-[var(--pq-text-muted)] font-sans mb-0.5">
                    {vp ? vp.tableHeaders.status : isAr ? 'الحجم / حالة الشبكة' : 'Size / Network'}
                  </div>
                  <div className="font-bold">
                    {formatBytes(result.outputBytes)} ·{' '}
                    {result.isOfflineNavigator
                      ? isAr
                        ? 'غير متصل'
                        : 'Offline'
                      : isAr
                        ? 'متصل'
                        : 'Online'}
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
            <h2 className="text-base sm:text-lg font-bold text-[var(--pq-text)] flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#2563EB]" />
              <span>
                {vp
                  ? vp.telemetryHeading
                  : isAr
                    ? 'سجل نشاط الشبكة اللحظي (الصفحة + Web Workers)'
                    : 'Live Network Activity Log (Tab + Web Workers)'}
              </span>
            </h2>
            <span className="text-xs font-mono text-[var(--pq-text-muted)] tabular-nums">
              {monitor.events.length} {isAr ? 'أحداث' : 'events'}
            </span>
          </div>

          {monitor.events.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] text-xs sm:text-sm text-[var(--pq-text-muted)]">
              {vp
                ? vp.telemetryEmpty
                : isAr
                  ? 'لم يُرصد أي طلب شبكة صادر من الصفحة أو الـ Workers حتى الآن. اضغط «تشغيل معالجة PDF محلية الآن» أو «اختبار الطيران» للتحقق.'
                  : 'No outgoing Fetch, XHR, or SendBeacon calls observed from this tab or its Web Workers so far. Click "Run Local PDF Processing Check" or "Airplane Mode Test" above to test.'}
            </div>
          ) : (
            <div className="overflow-x-auto border border-[var(--pq-border)] rounded-xl">
              <table className="w-full text-xs text-start">
                <thead className="bg-[var(--pq-bg-subtle)] text-[var(--pq-text-muted)] border-b border-[var(--pq-border)]">
                  <tr>
                    <th className="py-2 px-3">{isAr ? 'الوقت' : 'Time'}</th>
                    <th className="py-2 px-3">{vp ? vp.tableHeaders.type : isAr ? 'المصدر' : 'Origin'}</th>
                    <th className="py-2 px-3">API</th>
                    <th className="py-2 px-3">{vp ? vp.tableHeaders.endpoint : isAr ? 'الرابط' : 'Target URL'}</th>
                    <th className="py-2 px-3">{vp ? vp.tableHeaders.status : isAr ? 'النطاق' : 'Scope'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--pq-border)] font-mono">
                  {monitor.events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2 px-3 whitespace-nowrap">{ev.timestamp}</td>
                      <td className="py-2 px-3 uppercase font-semibold">{ev.source}</td>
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
            <h2 className="text-lg sm:text-xl font-bold text-[var(--pq-text)]">
              {vp
                ? vp.devtoolsHeading
                : isAr
                  ? 'خطوات التحقق المستقل عبر أدوات المطورين (DevTools Network)'
                  : 'How to Independently Audit PDFQuick Using Browser DevTools'}
            </h2>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[var(--pq-text-muted)]">
            {vp ? (
              vp.devtoolsSteps.map((step) => (
                <li
                  key={step.title}
                  className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-1"
                >
                  <div className="font-bold text-[var(--pq-text)]">{step.title}</div>
                  <p className="leading-relaxed">{step.desc}</p>
                </li>
              ))
            ) : (
              <>
                <li className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-1">
                  <div className="font-bold text-[var(--pq-text)]">
                    {isAr ? '1. افتح لوحة الشبكة (Network)' : '1. Open the DevTools Network Tab'}
                  </div>
                  <p className="leading-relaxed">
                    {isAr
                      ? 'اضغط F12 (أو Ctrl+Shift+I في ويندوز / Cmd+Option+I في ماك) ثم اختر تبويب Network، وحدد خيار Fetch/XHR لعزل طلبات البيانات من التبويب والـ Workers.'
                      : 'Press F12 (Ctrl+Shift+I on Windows/Linux or Cmd+Option+I on macOS), select the Network tab, and filter by Fetch/XHR to observe requests from both the tab and Web Workers.'}
                  </p>
                </li>

                <li className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-1">
                  <div className="font-bold text-[var(--pq-text)]">
                    {isAr ? '2. امسح السجل وافحص أي أداة' : '2. Clear Existing Requests & Process Any File'}
                  </div>
                  <p className="leading-relaxed">
                    {isAr
                      ? 'اضغط زر Clear لمسح طلبات تحميل الصفحة الأولى، ثم ادمج أو وقّع أو شفّر ملفاً. لن يُرصد أي طلب رفع صادر أثناء المعالجة والتنزيل.'
                      : 'Click the Clear icon after initial assets load, then merge, compress, protect, redact, or sign a file and inspect the Network table directly.'}
                  </p>
                </li>

                <li className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-1">
                  <div className="font-bold text-[var(--pq-text)]">
                    {isAr ? '3. فعّل وضع Offline في DevTools' : '3. Toggle Offline Throttling / Airplane Mode'}
                  </div>
                  <p className="leading-relaxed">
                    {isAr
                      ? 'في قائمة Network Throttling اختر Offline (أو افصل الواي فاي كلياً) ثم شغّل «اختبار الطيران» أعلاه أو أي أداة PDF؛ ستكتمل المعالجة بدون اتصال.'
                      : 'Set Network throttling to Offline (or turn off Wi-Fi) and click Airplane Mode Test above or open any core workspace tool—operations complete without connectivity.'}
                  </p>
                </li>

                <li className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-1">
                  <div className="font-bold text-[var(--pq-text)]">
                    {isAr ? '4. سياسة أمان صارمة واستبعاد الإعلانات' : '4. Enforced Zero-Inline CSP & Ad-Free Workspaces'}
                  </div>
                  <p className="leading-relaxed">
                    {isAr
                      ? 'تفرض ترويسات Vercel سياسة Content-Security-Policy صارمة، كما تُمنع جميع نصوص الإعلانات ومنصات الموافقة داخل كل صفحات الأدوات بما فيها Protect وSign وهذه الصفحة.'
                      : 'Production Vercel headers enforce strict Content-Security-Policy directives, and AdSense/CMP scripts stay blocked across all tool workspaces including /protect-pdf, /sign-pdf, and /verify.'}
                  </p>
                </li>
              </>
            )}
          </ol>

          <div className="pt-2 flex flex-wrap gap-4 items-center">
            <Link
              to="/how-we-protect-privacy"
              data-testid="verify-to-privacy-arch-link"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {vp
                  ? vp.archLinkLabel
                  : isAr
                    ? 'كيف نحمي خصوصيتك (الشرح التقني الكامل)'
                    : 'How We Protect Your Privacy'}
              </span>
            </Link>
            <Link
              to="/privacy"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>
                {vp
                  ? vp.policyLinkLabel
                  : isAr
                    ? 'قراءة سياسة الخصوصية الكاملة'
                    : 'Read Full Privacy Policy'}
              </span>
            </Link>
            <Link
              to="/redact-pdf"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
            >
              <span>
                {vp ? t('nav.redactPdf') : isAr ? 'تجربة أداة الطمس الآمن لـ PDF' : 'Try Secure Redaction Tool'}
              </span>
            </Link>
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="verify-github-link"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
              >
                <Github className="w-3.5 h-3.5" />
                <span>{t('footer.githubRepo')}</span>
              </a>
            )}
          </div>
        </section>

        <FrequentlyAskedQuestions
          faqs={faqs}
          title={
            vp?.faqsHeading ||
            (isAr ? 'الأسئلة الشائعة حول التحقق من الخصوصية' : 'Privacy Verification FAQ')
          }
          idPrefix="verify-faq"
          resetKey={`verify-${language}`}
        />
      </div>
    </div>
  );
};
