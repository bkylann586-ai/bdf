import React from 'react';
import { handleLinkClick, isArabicPath, toLocalizedPath, usePathname } from '../lib/router';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  locale?: 'en' | 'ar';
  children: React.ReactNode;
}

export const Link: React.FC<LinkProps> = ({ to, locale, children, onClick, ...props }) => {
  const currentPath = usePathname();
  const targetLocale = locale ?? (isArabicPath(currentPath) ? 'ar' : 'en');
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
