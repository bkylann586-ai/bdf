import { useCallback, useEffect, useRef, useState } from 'react';
import { downloadBlob } from './fileHelpers';

export const AUTO_DOWNLOAD_STORAGE_KEY = 'pdfquick_auto_download_v1';
const AUTO_DOWNLOAD_EVENT = 'pdfquick:auto-download-updated';

export function readAutoDownloadPreference(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(AUTO_DOWNLOAD_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeAutoDownloadPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTO_DOWNLOAD_STORAGE_KEY, enabled ? '1' : '0');
    window.dispatchEvent(new CustomEvent<boolean>(AUTO_DOWNLOAD_EVENT, { detail: enabled }));
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function useAutoDownload(): [boolean, (next: boolean) => void] {
  const [enabled, setEnabledState] = useState<boolean>(() => readAutoDownloadPreference());

  useEffect(() => {
    setEnabledState(readAutoDownloadPreference());

    const handleCustomEvent = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      if (typeof custom.detail === 'boolean') {
        setEnabledState(custom.detail);
      } else {
        setEnabledState(readAutoDownloadPreference());
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === AUTO_DOWNLOAD_STORAGE_KEY) {
        setEnabledState(e.newValue === '1');
      }
    };

    window.addEventListener(AUTO_DOWNLOAD_EVENT, handleCustomEvent);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(AUTO_DOWNLOAD_EVENT, handleCustomEvent);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setAutoDownload = useCallback((next: boolean) => {
    setEnabledState(next);
    writeAutoDownloadPreference(next);
  }, []);

  return [enabled, setAutoDownload];
}

export function useAutoDownloadOnce(
  blob: Blob | null | undefined,
  filename: string | undefined,
  enabled: boolean
): boolean {
  const triggeredBlobRef = useRef<Blob | null>(null);
  const [didAutoDownload, setDidAutoDownload] = useState(false);

  useEffect(() => {
    if (!blob || !filename || !enabled) {
      if (!blob) {
        setDidAutoDownload(false);
      }
      return;
    }

    if (triggeredBlobRef.current === blob) {
      return;
    }

    triggeredBlobRef.current = blob;
    const timer = window.setTimeout(() => {
      downloadBlob(blob, filename);
      setDidAutoDownload(true);
    }, 80);

    return () => {
      window.clearTimeout(timer);
    };
  }, [blob, filename, enabled]);

  return didAutoDownload;
}
