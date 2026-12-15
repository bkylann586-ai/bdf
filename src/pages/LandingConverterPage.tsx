import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { ImagesToPdfTool } from '../components/tools/ImagesToPdfTool';
import { PdfToImagesTool } from '../components/tools/PdfToImagesTool';
import {
  getLandingConverterById,
  type LandingConverterId,
} from '../lib/landingPagesCatalog';
import { useLocalizedPages, useTranslation } from '../lib/i18n';

interface LandingConverterPageProps {
  converterId: LandingConverterId;
}

export const LandingConverterPage: React.FC<LandingConverterPageProps> = ({ converterId }) => {
  const { language } = useTranslation();
  const localizedPages = useLocalizedPages();
  const isAr = language === 'ar';
  const entry = getLandingConverterById(converterId);
  const localizedConverter = localizedPages?.landingConverters?.[converterId];

  return (
    <ToolLayout
      tool={entry.tool}
      localizedOverride={isAr ? entry.arMeta : undefined}
      arOverride={entry.arContent}
      exactFaqsOnly={true}
      howToSteps={entry.howToSteps}
      technicalDetails={entry.technicalDetails}
      faqs={entry.faqs}
      useCases={entry.useCases}
      specsSummary={entry.specsSummary}
      capabilities={entry.capabilities}
      troubleshooting={entry.troubleshooting}
      directAnswerHeading={entry.directAnswerHeading}
      directAnswer={entry.directAnswer}
      technicalIntro={entry.technicalIntro}
    >
      {entry.engine === 'images-to-pdf' ? (
        <ImagesToPdfTool
          acceptedFormats={entry.toolProps.acceptedFormats}
          defaultOutputName={entry.toolProps.defaultOutputName}
          defaultSampleFormats={entry.toolProps.defaultSampleFormats}
          helperText={localizedConverter?.helperText}
          helperTextEn={entry.toolProps.helperTextEn}
          helperTextAr={entry.toolProps.helperTextAr}
          sampleLabel={localizedConverter?.sampleLabel}
          sampleLabelEn={entry.toolProps.sampleLabelEn}
          sampleLabelAr={entry.toolProps.sampleLabelAr}
          toolAnalyticsId={entry.id}
        />
      ) : (
        <PdfToImagesTool
          defaultFormat={entry.toolProps.defaultFormat}
          defaultScale={entry.toolProps.defaultScale}
          helperText={localizedConverter?.helperText}
          helperTextEn={entry.toolProps.helperTextEn}
          helperTextAr={entry.toolProps.helperTextAr}
          sampleLabel={localizedConverter?.sampleLabel}
          sampleLabelEn={entry.toolProps.sampleLabelEn}
          sampleLabelAr={entry.toolProps.sampleLabelAr}
          toolAnalyticsId={entry.id}
        />
      )}
    </ToolLayout>
  );
};
