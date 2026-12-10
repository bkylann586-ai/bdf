export class WorkerCanvasFallbackError extends Error {
  constructor(
    message: string = 'OffscreenCanvas 2D or createImageBitmap unavailable in Worker; falling back to main-thread Canvas.'
  ) {
    super(message);
    this.name = 'WorkerCanvasFallbackError';
  }
}

export function supportsWorkerCanvas2d(): boolean {
  try {
    if (typeof OffscreenCanvas === 'undefined') {
      return false;
    }
    const probe = new OffscreenCanvas(1, 1);
    const ctx = probe.getContext('2d');
    const ok = Boolean(ctx && typeof probe.convertToBlob === 'function');
    probe.width = 0;
    probe.height = 0;
    return ok;
  } catch {
    return false;
  }
}

export function supportsWorkerImageCompression(): boolean {
  return supportsWorkerCanvas2d() && typeof createImageBitmap === 'function';
}
