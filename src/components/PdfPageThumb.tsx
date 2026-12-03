import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';

interface PdfPageThumbProps {
  file: File;
  alt: string;
}

export const PdfPageThumb: React.FC<PdfPageThumbProps> = ({ file, alt }) => {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const renderFirstPage = async () => {
      try {
        const {
          readFileAsArrayBuffer,
          openUnencryptedPdfJsDocument,
          renderPdfPageToCanvas,
          releaseCanvasMemory,
        } = await import('../lib/pdfUtils');
        if (cancelled) return;

        const buffer = await readFileAsArrayBuffer(file);
        if (cancelled) return;

        const { doc, cleanup } = await openUnencryptedPdfJsDocument(buffer);
        try {
          if (cancelled || doc.numPages < 1) return;
          const canvas = await renderPdfPageToCanvas(doc, 1, 0.28, {
            maxPixels: 400_000,
            maxDimension: 640,
            allowScaleClamp: true,
          });
          try {
            if (!cancelled && canvas.width > 0 && canvas.height > 0) {
              setThumbUrl(canvas.toDataURL('image/jpeg', 0.78));
            }
          } finally {
            releaseCanvasMemory(canvas);
          }
        } finally {
          await cleanup();
        }
      } catch {
        // Keep crisp FileText icon fallback if thumbnail rendering is skipped
      }
    };

    renderFirstPage();

    return () => {
      cancelled = true;
    };
  }, [file]);

  if (!thumbUrl) {
    return (
      <div className="w-10 h-12 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#2563EB] shrink-0">
        <FileText className="w-4 h-4" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="w-10 h-12 rounded-lg bg-white border border-[#CBD5E1] overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
      <img
        src={thumbUrl}
        alt={alt}
        className="w-full h-full object-contain"
        loading="lazy"
      />
    </div>
  );
};
