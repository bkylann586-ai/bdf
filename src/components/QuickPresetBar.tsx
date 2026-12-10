import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useTranslation } from '../lib/i18n';

export interface QuickPresetItem {
  id: string;
  label: string;
  onSelect: () => void;
  active?: boolean;
  disabled?: boolean;
  title?: string;
}

interface QuickPresetBarProps {
  presets: QuickPresetItem[];
  title?: string;
  className?: string;
}

export const QuickPresetBar: React.FC<QuickPresetBarProps> = ({
  presets,
  title,
  className = '',
}) => {
  const { language } = useTranslation();
  const isAr = language === 'ar';

  if (presets.length === 0) return null;

  return (
    <div
      data-quick-presets="true"
      className={`bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-3.5 space-y-2.5 ${className}`}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#475569]">
        <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
        <span>{title || (isAr ? 'إعدادات سريعة بنقرة واحدة' : '1-Click Quick Presets')}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            disabled={preset.disabled}
            data-quick-preset-id={preset.id}
            aria-pressed={typeof preset.active === 'boolean' ? preset.active : undefined}
            title={preset.title}
            onClick={preset.onSelect}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              preset.active
                ? 'bg-[#102A56] text-white border-[#102A56] shadow-xs'
                : 'bg-white text-[#17243A] border-[#E2E8F0] hover:border-[#2563EB]/60 hover:text-[#2563EB]'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
};
