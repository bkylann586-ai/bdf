import React from 'react';
import { AlertCircle, Unlock } from 'lucide-react';
import { Link } from './Link';
import { useTranslation } from '../lib/i18n';

interface ToolErrorBannerProps {
  message: string | null;
  hideUnlockLink?: boolean;
}

export const ToolErrorBanner: React.FC<ToolErrorBannerProps> = ({
  message,
  hideUnlockLink = false,
}) => {
  const { language } = useTranslation();
  const isAr = language === 'ar';

  if (!message) return null;

  const isEncryptedError = !hideUnlockLink && /encrypted|password|مشفّر|مشفر|كلمة مرور/i.test(message);

  return (
    <div
      role="alert"
      className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex flex-wrap items-center justify-between gap-2.5 text-xs text-red-700"
    >
      <div className="flex items-start gap-2 min-w-0 flex-1">
        <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
        <span className="break-words">{message}</span>
      </div>
      {isEncryptedError && (
        <Link
          to="/unlock-pdf"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-[#102A56] hover:text-[#2563EB] hover:border-[#2563EB]/40 font-semibold whitespace-nowrap shrink-0 shadow-xs transition-colors"
        >
          <Unlock className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>{isAr ? 'فتح أداة إزالة قفل PDF' : 'Unlock PDF Tool'}</span>
        </Link>
      )}
    </div>
  );
};
