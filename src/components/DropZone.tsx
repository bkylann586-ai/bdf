import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Sparkles, Upload } from 'lucide-react';
import { useTranslation } from '../lib/i18n';
import {
  getDeviceAwareBrowserLimit,
  validateSelectedFiles,
  type DeviceMemoryLimitProfile,
} from '../lib/fileValidation';
import { extractNativeFiles, hasNativeFilesInDragEvent } from '../lib/dragDropUtils';
import { Upload3DIllustration } from './illustrations/PdfIllustrations';

interface DropZoneProps {
  accept: string;
  multiple: boolean;
  onFilesSelected: (files: File[]) => void;
  onSampleRequested?: () => void;
  sampleLabel?: string;
  helperText?: string;
  disabled?: boolean;
  existingTotalBytes?: number;
  delegateValidation?: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({
  accept,
  multiple,
  onFilesSelected,
  onSampleRequested,
  sampleLabel,
  helperText,
  disabled = false,
  existingTotalBytes = 0,
  delegateValidation = false,
}) => {
  const { t, language } = useTranslation();
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [memoryLimit, setMemoryLimit] = useState<DeviceMemoryLimitProfile>({
    hardLimitBytes: 250 * 1024 * 1024,
    softWarningBytes: 150 * 1024 * 1024,
    hardLimitMb: 250,
    softWarningMb: 150,
    maxProcessingMemoryBytes: 1000 * 1024 * 1024,
    maxProcessingMemoryMb: 1000,
    tier: 'desktop-standard',
    deviceMemoryGb: null,
    isMobileDevice: false,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);

  const displaySampleLabel = sampleLabel || t('dropzone.sample');
  const displayHelperText = helperText || t('dropzone.helper');
  const acceptedDisplay =
    accept
      .split(',')
      .filter((token) => token.startsWith('.'))
      .map((token) => token.replace('.', '').toUpperCase())
      .join(', ') || accept.replace(/\./g, ' ').toUpperCase();

  useEffect(() => {
    const resetDragState = () => {
      dragCounterRef.current = 0;
      setIsDragOver(false);
    };

    window.addEventListener('dragend', resetDragState);
    window.addEventListener('drop', resetDragState);
    return () => {
      window.removeEventListener('dragend', resetDragState);
      window.removeEventListener('drop', resetDragState);
    };
  }, []);

  const processFilesRef = useRef<(incomingFiles: File[]) => Promise<void>>(async () => {});

  useEffect(() => {
    setHydrated(true);
    setMemoryLimit(getDeviceAwareBrowserLimit());
    if (!disabled && fileInputRef.current?.files && fileInputRef.current.files.length > 0) {
      const preHydratedFiles = Array.from(fileInputRef.current.files);
      fileInputRef.current.value = '';
      void processFilesRef.current(preHydratedFiles);
    }
  }, []);

  const processFiles = async (incomingFiles: File[]) => {
    setErrorMessage(null);
    setWarningMessage(null);
    if (!incomingFiles || incomingFiles.length === 0) return;

    if (delegateValidation) {
      onFilesSelected(incomingFiles);
      return;
    }

    const result = await validateSelectedFiles(incomingFiles, {
      accept,
      multiple,
      existingTotalBytes,
      language,
    });

    if (result.errorMessage) {
      setErrorMessage(result.errorMessage);
    }
    if (result.warningMessage) {
      setWarningMessage(result.warningMessage);
    }

    if (result.validFiles.length > 0) {
      onFilesSelected(result.validFiles);
    }
  };
  processFilesRef.current = processFiles;

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled || !hasNativeFilesInDragEvent(e.dataTransfer)) return;
    dragCounterRef.current += 1;
    setIsDragOver(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled) {
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
      return;
    }
    if (!hasNativeFilesInDragEvent(e.dataTransfer)) return;
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOver) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled) return;

    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
    const leftContainer =
      !e.relatedTarget || !e.currentTarget.contains(e.relatedTarget as Node);
    if (dragCounterRef.current === 0 || leftContainer) {
      dragCounterRef.current = 0;
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragOver(false);
    if (disabled) return;

    const droppedFiles = extractNativeFiles(e.dataTransfer);
    if (droppedFiles.length > 0) {
      processFiles(droppedFiles);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const helperDescId = React.useId();

  return (
    <div className="w-full">
      <div
        data-dropzone="true"
        data-hydrated={hydrated ? 'true' : 'false'}
        data-drag-over={isDragOver ? 'true' : 'false'}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`group relative border-2 border-dashed rounded-2xl p-6 sm:p-12 text-center cursor-pointer transition-all duration-150 ${
          isDragOver
            ? 'border-[#2563EB] bg-gradient-to-br from-[#EFF6FF] to-[#F5F3FF] dark:bg-[#1E293B] dark:from-[#1E293B] dark:to-[#2E1065]/40 ring-4 ring-[#2563EB]/20 shadow-md scale-[1.004]'
            : 'border-[#CBD5E1] hover:border-[#2563EB] bg-gradient-to-b from-white to-[#F8FAFC] hover:from-[#F8FAFC] hover:to-[#EFF6FF]/60 dark:bg-[#111827] dark:from-[#111827] dark:to-[#0F172A] dark:hover:from-[#172033] dark:hover:to-[#1E293B] shadow-[0_6px_24px_rgba(15,23,42,0.03)]'
        } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />

        <div className="flex flex-col items-center justify-center max-w-lg mx-auto">
          <div className="mb-4 pointer-events-none">
            <Upload3DIllustration active={isDragOver} />
          </div>

          <button
            type="button"
            disabled={disabled}
            aria-describedby={helperDescId}
            onClick={(e) => {
              e.stopPropagation();
              if (!disabled) fileInputRef.current?.click();
            }}
            className={`w-full sm:w-auto max-w-xs inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[52px] rounded-xl text-base font-bold text-white shadow-sm mb-3 transition-all cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${
              isDragOver
                ? 'bg-[#1D4ED8] scale-[1.02]'
                : 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] group-hover:from-[#1D4ED8] group-hover:to-[#7C3AED]'
            }`}
          >
            <Upload className="w-5 h-5 shrink-0" />
            <span>{isDragOver ? t('dropzone.dragActive') : t('dropzone.clickToSelect')}</span>
          </button>

          <div id={helperDescId} className="pointer-events-none">
            <p
              className={`text-xs sm:text-sm mb-4 transition-colors ${
                isDragOver ? 'text-[#1D4ED8] font-semibold' : 'text-[#475569]'
              }`}
            >
              {isDragOver
                ? multiple
                  ? t('dropzone.releaseBatch')
                  : t('dropzone.releaseSingle')
                : t('dropzone.orDrag')}
            </p>

            <div
              className={`flex flex-wrap items-center justify-center gap-2 text-xs font-mono tabular-nums mb-2 transition-colors ${
                isDragOver ? 'text-[#0F172A] font-semibold' : 'text-[#475569]'
              }`}
            >
              <span className="font-semibold text-[#1D4ED8]">{acceptedDisplay}</span>
              <span aria-hidden="true">·</span>
              <span>{multiple ? t('dropzone.batchFiles') : t('dropzone.singleFile')}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t('dropzone.ramLimitCap', {
                  mb: memoryLimit.hardLimitMb,
                  ram: memoryLimit.maxProcessingMemoryMb,
                  device: memoryLimit.isMobileDevice
                    ? t('dropzone.deviceMobile')
                    : t('dropzone.deviceDesktop'),
                })}
              </span>
            </div>

            <p className="text-[11px] text-[#475569] mt-1 max-w-md leading-relaxed mx-auto">
              {displayHelperText}
            </p>
          </div>
        </div>
      </div>

      {/* Soft device-memory warning banner */}
      {warningMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2.5 text-xs text-amber-900"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>{warningMessage}</span>
        </div>
      )}

      {/* Error notification banner */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-3 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2.5 text-xs text-red-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Sample file generator link */}
      {onSampleRequested && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSampleRequested();
            }}
            className="inline-flex items-center justify-center gap-2 text-xs text-[#0F172A] hover:text-[#2563EB] font-semibold bg-[#F8FAFC] hover:bg-[#EFF6FF] px-4 py-2 min-h-[40px] max-w-full rounded-xl border border-[#E2E8F0] hover:border-[#2563EB]/40 transition-colors whitespace-normal text-center leading-snug cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
            <span>{displaySampleLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
};
