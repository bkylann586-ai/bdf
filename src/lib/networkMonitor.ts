export interface ObservedNetworkEvent {
  id: string;
  kind: 'fetch' | 'xhr' | 'beacon' | 'resource';
  method: string;
  url: string;
  timestamp: string;
  duringProcessing: boolean;
  sameOrigin: boolean;
}

export interface NetworkMonitorSnapshot {
  installed: boolean;
  isCapturing: boolean;
  processingRequestCount: number;
  sessionRequestCount: number;
  events: ObservedNetworkEvent[];
}

type Listener = (snapshot: NetworkMonitorSnapshot) => void;

const listeners = new Set<Listener>();
const MAX_EVENTS = 50;

let refCount = 0;
let installed = false;
let isCapturing = false;
let processingRequestCount = 0;
let sessionRequestCount = 0;
let events: ObservedNetworkEvent[] = [];
let eventSeq = 0;

let origFetch: typeof window.fetch | null = null;
let origXhrOpen: typeof XMLHttpRequest.prototype.open | null = null;
let origXhrSend: typeof XMLHttpRequest.prototype.send | null = null;
let origSendBeacon: typeof navigator.sendBeacon | null = null;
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
  url: string
) {
  // Ignore blob: and data: local object reads — they never touch the network
  if (url.startsWith('blob:') || url.startsWith('data:')) {
    return;
  }

  sessionRequestCount += 1;
  if (isCapturing) {
    processingRequestCount += 1;
  }

  eventSeq += 1;
  const entry: ObservedNetworkEvent = {
    id: `net-${eventSeq}`,
    kind,
    method: method.toUpperCase(),
    url,
    timestamp: new Date().toLocaleTimeString(),
    duringProcessing: isCapturing,
    sameOrigin: isSameOriginUrl(url),
  };
  events = [entry, ...events].slice(0, MAX_EVENTS);
  emitSnapshot();
}

export function getNetworkMonitorSnapshot(): NetworkMonitorSnapshot {
  return {
    installed,
    isCapturing,
    processingRequestCount,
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
  sessionRequestCount = 0;
  events = [];
  isCapturing = false;
  emitSnapshot();
}

function installHooks(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  // 1) Wrap window.fetch
  if (typeof window.fetch === 'function') {
    origFetch = window.fetch.bind(window);
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const url = resolveUrlString(input);
      const method =
        init?.method ||
        (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET');
      recordObservedEvent('fetch', method, url);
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
      recordObservedEvent('xhr', meta.method, meta.url);
      return origXhrSend!.apply(this, [body]);
    };
  }

  // 3) Wrap navigator.sendBeacon
  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    origSendBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      recordObservedEvent('beacon', 'POST', resolveUrlString(url));
      return origSendBeacon!(url, data);
    };
  }

  // 4) Attach PerformanceObserver for resource entries while capturing
  if (typeof PerformanceObserver !== 'undefined') {
    try {
      perfObserver = new PerformanceObserver((list) => {
        if (!isCapturing) return;
        for (const entry of list.getEntries()) {
          const res = entry as PerformanceResourceTiming;
          if (!res.name || res.name.startsWith('blob:') || res.name.startsWith('data:')) {
            continue;
          }
          // Deduplicate if already logged by fetch/xhr wrapper within the last 100ms
          const alreadyLogged = events.some(
            (ev) => ev.duringProcessing && ev.url === res.name && ev.kind !== 'resource'
          );
          if (!alreadyLogged && res.initiatorType !== 'navigation') {
            recordObservedEvent('resource', res.initiatorType || 'GET', res.name);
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
  if (perfObserver) {
    try {
      perfObserver.disconnect();
    } catch {
      // ignore
    }
    perfObserver = null;
  }
}
