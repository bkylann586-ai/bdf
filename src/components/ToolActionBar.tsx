import React from 'react';
import { AutoDownloadToggle } from './AutoDownloadToggle';

interface ToolActionBarProps {
  children: React.ReactNode;
  statusNote?: React.ReactNode;
  className?: string;
}

export const ToolActionBar: React.FC<ToolActionBarProps> = ({
  children,
  statusNote,
  className = '',
}) => {
  return (
    <div
      className={`max-md:contents md:flex md:items-center md:justify-between md:gap-3 md:pt-3 md:border-t md:border-[#E2E8F0] ${className}`}
    >
      <div className="max-md:pt-3 max-md:border-t max-md:border-[#E2E8F0] flex flex-wrap items-center gap-3 min-w-0">
        <AutoDownloadToggle />
        {statusNote && (
          <div className="text-xs text-[#64748B] min-w-0">
            {statusNote}
          </div>
        )}
      </div>

      <div
        data-tool-action-bar="true"
        className="max-md:sticky max-md:bottom-0 max-md:z-30 max-md:bg-white/95 max-md:backdrop-blur-md max-md:border-t max-md:border-[#E2E8F0] max-md:-mx-2 max-md:px-2 max-md:py-1.5 max-md:rounded-b-xl max-md:shadow-[0_-6px_18px_rgba(15,23,42,0.08)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0"
      >
        {children}
      </div>
    </div>
  );
};
