import type { WorkerNetEventMessage } from './workers/workerNetworkMonitor';

export interface ObservedNetworkEvent {
  id: string;
  kind: 'fetch' | 'xhr' | 'beacon' | 'resource';
  method: string;
  url: string;
  timestamp: string;
  duringProcessing: boolean;
  sameOrigin: boolean;
  source: 'page' | 'worker';
}

export interface NetworkMonitorSnapshot {
  installed: boolean;
  isCapturing: boolean;
  processingRequestCount: number;
  processingExternalRequestCount: number;
  processingSameOriginRequestCount: number;
  workerRequestCount: number;
  sessionRequestCount: number;
  events: ObservedNetworkEvent[];
}

type Listener = (snapshot: NetworkMonitorSnapshot) => void;

const CHANNEL_NAME = 'pdfquick_worker_net_monitor';
const listeners = new Set<Listener>();
const MAX_EVENTS = 50;
const seenWorkerEventIds = new Set<string>();

let refCount = 0;
let installed = false;
let isCapturing = false;
let processingRequestCount = 0;
let processingExternalRequestCount = 0;
let processingSameOriginRequestCount = 0;
let workerRequestCount = 0;
let sessionRequestCount = 0;
let events: ObservedNetworkEvent[] = [];
let eventSeq = 0;

let origFetch: typeof window.fetch | null = null;
let origXhrOpen: typeof XMLHttpRequest.prototype.open | null = null;
let origXhrSend: typeof XMLHttpRequest.prototype.send | null = null;
let origSendBeacon: typeof navigator.sendBeacon | null = null;
let origWorkerCtor: typeof Worker | null = null;
let workerChannel: BroadcastChannel | null = null;
let perfObserver: PerformanceObserver | null = null;
const xhrMetaMap = new WeakMap<XMLHttpRequest, { method: string; url: string }>();

function emitSnapshot() {
  const snap = getNetworkMonitorSnapshot();
  listeners.forEach((cb) => cb(snap));
}

function resolveUrlString(raw: unknown): string {
  try {
    if (typeof raw === 'string') return raw;
    if (raw instanceof URL) return raw.href;
    if (typeof Request !== 'undefined' && raw instanceof Request) return raw.url;
  } catch {
    // ignore
  }
  return String(raw || '');
}

function isSameOriginUrl(urlStr: string): boolean {
  if (!urlStr || typeof window === 'undefined') return true;
  if (urlStr.startsWith('blob:') || urlStr.startsWith('data:')) return true;
  try {
    const parsed = new URL(urlStr, window.location.origin);
    return parsed.origin === window.location.origin;
  } catch {
    return false;
  }
}

function recordObservedEvent(
  kind: ObservedNetworkEvent['kind'],
  method: string,
  url: string,
  source: 'page' | 'worker' = 'page',
  sameOriginOverride?: boolean
) {
  // Ignore blob: and data: local object reads — they never touch the network
  if (url.startsWith('blob:') || url.startsWith('data:')) {
    return;
  }

  const sameOrigin = typeof sameOriginOverride === 'boolean' ? sameOriginOverride : isSameOriginUrl(url);

  sessionRequestCount += 1;
  if (source === 'worker') {
    workerRequestCount += 1;
  }
  if (isCapturing) {
    processingRequestCount += 1;
    if (sameOrigin) {
      processingSameOriginRequestCount += 1;
    } else {
      processingExternalRequestCount += 1;
    }
  }

  eventSeq += 1;
  const entry: ObservedNetworkEvent = {
    id: `net-${eventSeq}`,
    kind,
    method: method.toUpperCase(),
    url,
    timestamp: new Date().toLocaleTimeString(),
    duringProcessing: isCapturing,
    sameOrigin,
    source,
  };
  events = [entry, ...events].slice(0, MAX_EVENTS);
  emitSnapshot();
}

export function isWorkerNetEventMessage(data: unknown): data is WorkerNetEventMessage {
  return Boolean(
    data &&
      typeof data === 'object' &&
      (data as { __pdfquickWorkerNetMonitor?: unknown }).__pdfquickWorkerNetMonitor === true
  );
}

export function reportWorkerNetworkEvent(msg: WorkerNetEventMessage): void {
  if (!msg || !msg.eventId) return;
  if (seenWorkerEventIds.has(msg.eventId)) return;
  seenWorkerEventIds.add(msg.eventId);
  if (seenWorkerEventIds.size > 400) {
    const first = seenWorkerEventIds.values().next().value;
    if (first) seenWorkerEventIds.delete(first);
  }
  recordObservedEvent(msg.kind, msg.method, msg.url, 'worker', msg.sameOrigin);
}

export function getNetworkMonitorSnapshot(): NetworkMonitorSnapshot {
  return {
    installed,
    isCapturing,
    processingRequestCount,
    processingExternalRequestCount,
    processingSameOriginRequestCount,
    workerRequestCount,
    sessionRequestCount,
    events,
  };
}

export function subscribeNetworkMonitor(listener: Listener): () => void {
  listeners.add(listener);
  refCount += 1;
  if (refCount === 1) {
    installHooks();
  }
  listener(getNetworkMonitorSnapshot());

  return () => {
    listeners.delete(listener);
    refCount = Math.max(0, refCount - 1);
    if (refCount === 0) {
      uninstallHooks();
    }
  };
}

export function startProcessingCapture(): void {
  processingRequestCount = 0;
  processingExternalRequestCount = 0;
  processingSameOriginRequestCount = 0;
  isCapturing = true;
  emitSnapshot();
}

export function stopProcessingCapture(): NetworkMonitorSnapshot {
  isCapturing = false;
  const snap = getNetworkMonitorSnapshot();
  emitSnapshot();
  return snap;
}

export function resetNetworkMonitor(): void {
  processingRequestCount = 0;
  processingExternalRequestCount = 0;
  processingSameOriginRequestCount = 0;
  workerRequestCount = 0;
  sessionRequestCount = 0;
  events = [];
  isCapturing = false;
  seenWorkerEventIds.clear();
  emitSnapshot();
}

function buildWorkerMonitorShimSource(targetHref: string, isModule: boolean): string {
  const hookSnippet = `
(function(){
  if (self.__pdfquickWorkerNetInstalled) return;
  self.__pdfquickWorkerNetInstalled = true;
  var ch = null;
  try { if (typeof BroadcastChannel === 'function') ch = new BroadcastChannel(${JSON.stringify(CHANNEL_NAME)}); } catch(e) {}
  var count = 0;
  var seq = 0;
  function resolveUrl(raw){
    try {
      if (typeof raw === 'string') return raw;
      if (typeof URL !== 'undefined' && raw instanceof URL) return raw.href;
      if (typeof Request !== 'undefined' && raw instanceof Request) return raw.url;
    } catch(e){}
    return String(raw || '');
  }
  function isSameOrigin(u){
    if (!u || u.indexOf('blob:') === 0 || u.indexOf('data:') === 0) return true;
    try {
      var base = self.location && self.location.href ? self.location.href : ${JSON.stringify(targetHref)};
      return new URL(u, base).origin === new URL(base).origin;
    } catch(e){ return false; }
  }
  function emit(kind, method, url){
    if (!url || url.indexOf('blob:') === 0 || url.indexOf('data:') === 0) return;
    count += 1;
    seq += 1;
    var payload = {
      __pdfquickWorkerNetMonitor: true,
      eventId: 'wrk-' + Date.now() + '-' + seq + '-' + Math.random().toString(36).slice(2, 6),
      kind: kind,
      method: String(method || 'GET').toUpperCase(),
      url: url,
      timestamp: new Date().toLocaleTimeString(),
      sameOrigin: isSameOrigin(url),
      workerRequestCount: count
    };
    if (ch) { try { ch.postMessage(payload); } catch(e){} }
  }
  if (typeof self.fetch === 'function') {
    var origFetch = self.fetch.bind(self);
    self.fetch = function(input, init){
      var u = resolveUrl(input);
      var m = (init && init.method) || (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET');
      emit('fetch', m, u);
      return origFetch(input, init);
    };
  }
  if (typeof self.XMLHttpRequest !== 'undefined') {
    var xp = self.XMLHttpRequest.prototype;
    var oo = xp.open;
    var os = xp.send;
    var xm = new WeakMap();
    xp.open = function(method, url){
      xm.set(this, { method: method || 'GET', url: resolveUrl(url) });
      return oo.apply(this, arguments);
    };
    xp.send = function(){
      var meta = xm.get(this) || { method: 'GET', url: 'unknown' };
      emit('xhr', meta.method, meta.url);
      return os.apply(this, arguments);
    };
  }
  if (typeof self.navigator !== 'undefined' && typeof self.navigator.sendBeacon === 'function') {
    var ob = self.navigator.sendBeacon.bind(self.navigator);
    self.navigator.sendBeacon = function(url, data){
      emit('beacon', 'POST', resolveUrl(url));
      return ob(url, data);
    };
  }
})();
`;

  if (isModule) {
    return `${hookSnippet}
const __queuedMsgs = [];
const __bufferHandler = (e) => { __queuedMsgs.push(e); };
self.addEventListener('message', __bufferHandler);
await import(${JSON.stringify(targetHref)});
self.removeEventListener('message', __bufferHandler);
for (const __ev of __queuedMsgs) {
  self.dispatchEvent(new MessageEvent('message', { data: __ev.data, ports: __ev.ports }));
}
`;
  }

  return `${hookSnippet}
importScripts(${JSON.stringify(targetHref)});
`;
}

function installHooks(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  // 0) Subscribe to BroadcastChannel messages emitted from Web Workers
  if (typeof BroadcastChannel === 'function') {
    try {
      workerChannel = new BroadcastChannel(CHANNEL_NAME);
      workerChannel.addEventListener('message', (event: MessageEvent) => {
        if (isWorkerNetEventMessage(event.data)) {
          reportWorkerNetworkEvent(event.data);
        }
      });
    } catch {
      workerChannel = null;
    }
  }

  // 1) Wrap window.fetch
  if (typeof window.fetch === 'function') {
    origFetch = window.fetch.bind(window);
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const url = resolveUrlString(input);
      const method =
        init?.method ||
        (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET');
      recordObservedEvent('fetch', method, url, 'page');
      return origFetch!(input, init);
    };
  }

  // 2) Wrap XMLHttpRequest
  if (typeof XMLHttpRequest !== 'undefined') {
    origXhrOpen = XMLHttpRequest.prototype.open;
    origXhrSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (
      this: XMLHttpRequest,
      method: string,
      url: string | URL,
      ...rest: unknown[]
    ) {
      xhrMetaMap.set(this, {
        method: method || 'GET',
        url: resolveUrlString(url),
      });
      return origXhrOpen!.apply(this, [method, url, ...(rest as [boolean, string?, string?])]);
    };

    XMLHttpRequest.prototype.send = function (
      this: XMLHttpRequest,
      body?: Document | XMLHttpRequestBodyInit | null
    ) {
      const meta = xhrMetaMap.get(this) || { method: 'GET', url: 'unknown' };
      recordObservedEvent('xhr', meta.method, meta.url, 'page');
      return origXhrSend!.apply(this, [body]);
    };
  }

  // 3) Wrap navigator.sendBeacon
  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    origSendBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      recordObservedEvent('beacon', 'POST', resolveUrlString(url), 'page');
      return origSendBeacon!(url, data);
    };
  }

  // 4) Wrap window.Worker so spawned Workers also report fetch/XHR/sendBeacon to the page
  if (typeof window.Worker === 'function') {
    origWorkerCtor = window.Worker;
    const WrappedWorker = function (
      this: unknown,
      scriptURL: string | URL,
      options?: WorkerOptions
    ) {
      const OrigW = origWorkerCtor!;
      const rawUrl = resolveUrlString(scriptURL);
      let workerInstance: Worker;

      const isBlobOrData = rawUrl.startsWith('blob:') || rawUrl.startsWith('data:');
      const isNativeMonitoredWorker = rawUrl.includes('pdfProcessing.worker');

      if (!isBlobOrData && !isNativeMonitoredWorker) {
        try {
          const absUrl = new URL(rawUrl, window.location.href);
          if (absUrl.origin === window.location.origin) {
            const isModule = options?.type === 'module';
            const shimSrc = buildWorkerMonitorShimSource(absUrl.href, isModule);
            const blobUrl = URL.createObjectURL(
              new Blob([shimSrc], { type: 'application/javascript' })
            );
            workerInstance = new OrigW(blobUrl, options);
            setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
          } else {
            workerInstance = new OrigW(scriptURL, options);
          }
        } catch {
          workerInstance = new OrigW(scriptURL, options);
        }
      } else {
        workerInstance = new OrigW(scriptURL, options);
      }

      workerInstance.addEventListener('message', (event: MessageEvent) => {
        if (isWorkerNetEventMessage(event.data)) {
          reportWorkerNetworkEvent(event.data);
        }
      });

      return workerInstance;
    } as unknown as typeof Worker;

    WrappedWorker.prototype = origWorkerCtor.prototype;
    window.Worker = WrappedWorker;
  }

  // 5) Attach PerformanceObserver for resource entries while capturing
  if (typeof PerformanceObserver !== 'undefined') {
    try {
      perfObserver = new PerformanceObserver((list) => {
        if (!isCapturing) return;
        for (const entry of list.getEntries()) {
          const res = entry as PerformanceResourceTiming;
          if (!res.name || res.name.startsWith('blob:') || res.name.startsWith('data:')) {
            continue;
          }
          // Deduplicate if already logged by fetch/xhr wrapper
          const alreadyLogged = events.some(
            (ev) => ev.duringProcessing && ev.url === res.name && ev.kind !== 'resource'
          );
          if (!alreadyLogged && res.initiatorType !== 'navigation') {
            recordObservedEvent('resource', res.initiatorType || 'GET', res.name, 'page');
          }
        }
      });
      perfObserver.observe({ entryTypes: ['resource'] });
    } catch {
      perfObserver = null;
    }
  }

  emitSnapshot();
}

function uninstallHooks(): void {
  if (!installed || typeof window === 'undefined') return;
  installed = false;
  isCapturing = false;

  if (workerChannel) {
    try {
      workerChannel.close();
    } catch {
      // ignore
    }
    workerChannel = null;
  }
  if (origFetch) {
    window.fetch = origFetch;
    origFetch = null;
  }
  if (origXhrOpen) {
    XMLHttpRequest.prototype.open = origXhrOpen;
    origXhrOpen = null;
  }
  if (origXhrSend) {
    XMLHttpRequest.prototype.send = origXhrSend;
    origXhrSend = null;
  }
  if (origSendBeacon && typeof navigator !== 'undefined') {
    navigator.sendBeacon = origSendBeacon;
    origSendBeacon = null;
  }
  if (origWorkerCtor) {
    window.Worker = origWorkerCtor;
    origWorkerCtor = null;
  }
  if (perfObserver) {
    try {
      perfObserver.disconnect();
    } catch {
      // ignore
    }
    perfObserver = null;
  }
}
