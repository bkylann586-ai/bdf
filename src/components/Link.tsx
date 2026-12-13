import React from 'react';
import type { AllLanguageCode } from '../lib/i18nConfig';
import { getPathLanguage, handleLinkClick, toLocalizedPath, usePathname } from '../lib/router';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  locale?: AllLanguageCode;
  children: React.ReactNode;
}

export const Link: React.FC<LinkProps> = ({ to, locale, children, onClick, ...props }) => {
  const currentPath = usePathname();
  const targetLocale = locale ?? getPathLanguage(currentPath);
  const resolvedHref = to.startsWith('/') && !to.startsWith('//')
    ? toLocalizedPath(to, targetLocale)
    : to;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    handleLinkClick(e, resolvedHref);
  };

  return (
    <a href={resolvedHref} onClick={handleClick} {...props}>
      {children}
    </a>
  );
};
