import { useCallback, useEffect, useState } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'pdfquick_theme_v1';
const THEME_EVENT_NAME = 'pdfquick:theme-changed';

export function getSavedThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') return raw;
  } catch {
    // ignore storage restriction
  }
  return 'system';
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveEffectiveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  return getSystemPrefersDark() ? 'dark' : 'light';
}

export function applyThemeToDocument(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolved === 'dark' ? '#0B1220' : '#ffffff');
  }
}

export function setThemePreference(pref: ThemePreference): ResolvedTheme {
  if (typeof window !== 'undefined') {
    try {
      if (pref === 'system') {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, pref);
      }
    } catch {
      // ignore storage failure
    }
  }
  const resolved = resolveEffectiveTheme(pref);
  applyThemeToDocument(resolved);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(THEME_EVENT_NAME, { detail: { preference: pref, resolved } })
    );
  }
  return resolved;
}

/**
 * Hydration-safe React hook for CSS-variable Dark Mode.
 * Always initializes SSR/first-render deterministically as 'light' with mounted=false,
 * then syncs immediately in useEffect with saved preference or prefers-color-scheme.
 */
export function useTheme() {
  const [mounted, setMounted] = useState(false);
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light');

  useEffect(() => {
    setMounted(true);
    const syncNow = () => {
      const saved = getSavedThemePreference();
      const resolved = resolveEffectiveTheme(saved);
      setPreferenceState(saved);
      setResolvedTheme(resolved);
      applyThemeToDocument(resolved);
    };

    syncNow();

    const mql =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const handleSystemChange = () => {
      if (getSavedThemePreference() === 'system') {
        syncNow();
      }
    };

    const handleThemeEvent = () => {
      syncNow();
    };

    mql?.addEventListener?.('change', handleSystemChange);
    window.addEventListener(THEME_EVENT_NAME, handleThemeEvent);
    window.addEventListener('storage', handleThemeEvent);

    return () => {
      mql?.removeEventListener?.('change', handleSystemChange);
      window.removeEventListener(THEME_EVENT_NAME, handleThemeEvent);
      window.removeEventListener('storage', handleThemeEvent);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const current = resolveEffectiveTheme(getSavedThemePreference());
    const next: ResolvedTheme = current === 'dark' ? 'light' : 'dark';
    setPreferenceState(next);
    setResolvedTheme(next);
    setThemePreference(next);
  }, []);

  return {
    mounted,
    preference,
    resolvedTheme,
    toggleTheme,
  };
}
