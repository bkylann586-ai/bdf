import React from 'react';
import { Download } from 'lucide-react';
import { useAutoDownload } from '../lib/autoDownload';
import { useTranslation } from '../lib/i18n';

interface AutoDownloadToggleProps {
  className?: string;
}

export const AutoDownloadToggle: React.FC<AutoDownloadToggleProps> = ({ className = '' }) => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const [autoDownload, setAutoDownload] = useAutoDownload();

  return (
    <label
      data-autodownload-toggle="true"
      className={`inline-flex items-center gap-2.5 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer select-none transition-colors ${
        autoDownload
          ? 'bg-[#EFF6FF] border-[#2563EB]/40 text-[#102A56]'
          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1] hover:text-[#17243A]'
      } ${className}`}
    >
      <input
        type="checkbox"
        checked={autoDownload}
        onChange={(e) => setAutoDownload(e.target.checked)}
        aria-label={isAr ? 'تنزيل تلقائي عند الانتهاء' : 'Auto-download when complete'}
        className="w-4 h-4 accent-[#2563EB] rounded border-[#CBD5E1] cursor-pointer shrink-0"
      />
      <Download className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">
        {isAr ? 'تنزيل تلقائي عند الانتهاء' : 'Auto-download when complete'}
      </span>
    </label>
  );
};
