import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AllLanguageCode } from './i18nConfig';
import {
  buildFullLocalizedPath,
  extractLanguageFromPath,
  resolveCanonicalBasePath,
} from './localizedSlugs';

// Custom event name for History API state pushes
const NAVIGATE_EVENT = 'pdfquick:navigate';

const SsrPathContext = createContext<string | null>(null);

export const SsrRouterProvider: React.FC<{ path: string; children: React.ReactNode }> = ({
  path,
  children,
}) => {
  return React.createElement(SsrPathContext.Provider, { value: normalizePath(path) }, children);
};

export function normalizePath(path: string): string {
  if (!path) return '/';
  const clean = path.split('?')[0].split('#')[0].trim();
  const normalized = clean.replace(/\/+$/, '') || '/';
  return normalized;
}

export function getPathLanguage(path: string): AllLanguageCode {
  return extractLanguageFromPath(normalizePath(path));
}

export function isArabicPath(path: string): boolean {
  return getPathLanguage(path) === 'ar';
}

export function stripLocalePrefix(path: string): string {
  return resolveCanonicalBasePath(normalizePath(path));
}

export function toLocalizedPath(to: string, targetLang: AllLanguageCode): string {
  if (!to || !to.startsWith('/') || to.startsWith('//')) return to;
  const hashIndex = to.indexOf('#');
  const queryIndex = to.indexOf('?');
  let splitIdx = -1;
  if (queryIndex !== -1 && hashIndex !== -1) splitIdx = Math.min(queryIndex, hashIndex);
  else if (queryIndex !== -1) splitIdx = queryIndex;
  else if (hashIndex !== -1) splitIdx = hashIndex;

  const pathnamePart = splitIdx === -1 ? to : to.slice(0, splitIdx);
  const suffix = splitIdx === -1 ? '' : to.slice(splitIdx);
  const base = stripLocalePrefix(pathnamePart);

  return `${buildFullLocalizedPath(base, targetLang)}${suffix}`;
}

export function getCurrentPath(): string {
  if (typeof window === 'undefined') return '/';

  // Support backwards-compatible hash redirection (e.g. /#/merge-pdf -> /merge-pdf)
  if (window.location.hash.startsWith('#/')) {
    const hashPath = window.location.hash.slice(1);
    const normalized = normalizePath(hashPath);
    window.history.replaceState(null, '', normalized);
    return normalized;
  }

  return normalizePath(window.location.pathname);
}

export function navigate(to: string): void {
  if (typeof window === 'undefined') return;

  const hashIdx = to.indexOf('#');
  const hashId = hashIdx !== -1 ? to.slice(hashIdx + 1) : '';
  const targetPath = normalizePath(to);
  const targetUrl = hashId ? `${targetPath}#${hashId}` : targetPath;
  const current = normalizePath(window.location.pathname);

  if (targetPath !== current || window.location.hash !== (hashId ? `#${hashId}` : '')) {
    window.history.pushState(null, '', targetUrl);
    window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: targetPath }));
  }

  if (hashId) {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(hashId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  } else {
    window.scrollTo(0, 0);
  }
}

/**
 * React hook to observe the current route path and trigger re-renders on route changes
 */
export function usePathname(): string {
  const ssrPath = useContext(SsrPathContext);
  const [pathname, setPathname] = useState<string>(() => ssrPath ?? getCurrentPath());

  useEffect(() => {
    if (ssrPath) return;

    const handlePopState = () => {
      setPathname(getCurrentPath());
      if (!window.location.hash) {
        window.scrollTo(0, 0);
      }
    };

    const handleCustomNavigate = () => {
      setPathname(getCurrentPath());
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener(NAVIGATE_EVENT, handleCustomNavigate);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener(NAVIGATE_EVENT, handleCustomNavigate);
    };
  }, [ssrPath]);

  return ssrPath ?? pathname;
}

/**
 * Helper to handle link clicks seamlessly with the History API while preserving
 * native browser shortcuts (Cmd/Ctrl click, right-click, middle-click)
 */
export function handleLinkClick(
  e: React.MouseEvent<HTMLAnchorElement>,
  href: string
): void {
  // If user opened in new tab or window, let native behavior happen
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey
  ) {
    return;
  }

  // Only intercept internal application routes
  if (href.startsWith('/') && !href.startsWith('//')) {
    e.preventDefault();
    navigate(href);
  }
}
