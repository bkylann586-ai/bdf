export interface WorkerNetEventMessage {
  __pdfquickWorkerNetMonitor: true;
  eventId: string;
  kind: 'fetch' | 'xhr' | 'beacon';
  method: string;
  url: string;
  timestamp: string;
  sameOrigin: boolean;
  workerRequestCount: number;
}

const CHANNEL_NAME = 'pdfquick_worker_net_monitor';

let workerRequestCount = 0;
let eventSeq = 0;

function resolveUrlString(raw: unknown): string {
  try {
    if (typeof raw === 'string') return raw;
    if (typeof URL !== 'undefined' && raw instanceof URL) return raw.href;
    if (typeof Request !== 'undefined' && raw instanceof Request) return raw.url;
  } catch {
    // ignore
  }
  return String(raw || '');
}

function isSameOriginUrl(urlStr: string): boolean {
  if (!urlStr) return true;
  if (urlStr.startsWith('blob:') || urlStr.startsWith('data:')) return true;
  try {
    const base =
      typeof self !== 'undefined' && self.location?.href ? self.location.href : undefined;
    if (!base) return false;
    const parsed = new URL(urlStr, base);
    return parsed.origin === new URL(base).origin;
  } catch {
    return false;
  }
}

export function getWorkerNetworkRequestCount(): number {
  return workerRequestCount;
}

export function resetWorkerNetworkRequestCount(): void {
  workerRequestCount = 0;
}

export interface InstallWorkerMonitorOptions {
  /** Also echo telemetry on self.postMessage (used by PDFQuick's own dedicated worker). */
  postToParent?: boolean;
}

export function installWorkerNetworkMonitor(options: InstallWorkerMonitorOptions = {}): void {
  if (typeof self === 'undefined') return;
  const g = self as unknown as {
    __pdfquickWorkerNetInstalled?: boolean;
    fetch?: typeof fetch;
    XMLHttpRequest?: typeof XMLHttpRequest;
    navigator?: Navigator;
    postMessage?: (message: unknown, options?: WindowPostMessageOptions) => void;
    BroadcastChannel?: typeof BroadcastChannel;
  };
  if (g.__pdfquickWorkerNetInstalled) return;
  g.__pdfquickWorkerNetInstalled = true;

  let channel: BroadcastChannel | null = null;
  if (typeof g.BroadcastChannel === 'function') {
    try {
      channel = new g.BroadcastChannel(CHANNEL_NAME);
    } catch {
      channel = null;
    }
  }

  const recordWorkerRequest = (
    kind: WorkerNetEventMessage['kind'],
    method: string,
    url: string
  ) => {
    if (!url || url.startsWith('blob:') || url.startsWith('data:')) {
      return;
    }

    workerRequestCount += 1;
    eventSeq += 1;
    const payload: WorkerNetEventMessage = {
      __pdfquickWorkerNetMonitor: true,
      eventId: `wrk-${Date.now()}-${eventSeq}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      method: method.toUpperCase(),
      url,
      timestamp: new Date().toLocaleTimeString(),
      sameOrigin: isSameOriginUrl(url),
      workerRequestCount,
    };

    if (channel) {
      try {
        channel.postMessage(payload);
      } catch {
        // ignore channel failures
      }
    }

    if (options.postToParent && typeof g.postMessage === 'function') {
      try {
        g.postMessage(payload);
      } catch {
        // ignore postMessage errors
      }
    }
  };

  // 1) Wrap Worker self.fetch
  if (typeof g.fetch === 'function') {
    const origFetch = g.fetch.bind(self);
    g.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const url = resolveUrlString(input);
      const method =
        init?.method ||
        (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET');
      recordWorkerRequest('fetch', method, url);
      return origFetch(input, init);
    };
  }

  // 2) Wrap Worker XMLHttpRequest
  if (typeof g.XMLHttpRequest !== 'undefined') {
    const xhrProto = g.XMLHttpRequest.prototype;
    const origOpen = xhrProto.open;
    const origSend = xhrProto.send;
    const metaMap = new WeakMap<XMLHttpRequest, { method: string; url: string }>();

    xhrProto.open = function (
      this: XMLHttpRequest,
      method: string,
      url: string | URL,
      ...rest: unknown[]
    ) {
      metaMap.set(this, {
        method: method || 'GET',
        url: resolveUrlString(url),
      });
      return origOpen.apply(this, [method, url, ...(rest as [boolean, string?, string?])]);
    };

    xhrProto.send = function (
      this: XMLHttpRequest,
      body?: Document | XMLHttpRequestBodyInit | null
    ) {
      const meta = metaMap.get(this) || { method: 'GET', url: 'unknown' };
      recordWorkerRequest('xhr', meta.method, meta.url);
      return origSend.apply(this, [body]);
    };
  }

  // 3) Wrap Worker navigator.sendBeacon
  if (typeof g.navigator !== 'undefined' && typeof g.navigator.sendBeacon === 'function') {
    const origBeacon = g.navigator.sendBeacon.bind(g.navigator);
    g.navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      recordWorkerRequest('beacon', 'POST', resolveUrlString(url));
      return origBeacon(url, data);
    };
  }
}
