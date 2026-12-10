import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { FillPdfFormTool } from '../components/tools/FillPdfFormTool';
import { getToolById } from '../lib/toolsCatalog';

export const FillPdfFormPage: React.FC = () => {
  const tool = getToolById('fill-pdf-form')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Interactive PDF Form',
      description: 'Open an unencrypted AcroForm PDF locally in browser RAM without uploading anything to external servers.',
    },
    {
      step: '2',
      title: 'Edit Text, Checkboxes & Choices',
      description: 'Fill detected text boxes, toggle checkboxes, pick dropdown or radio selections, and search fields effortlessly.',
    },
    {
      step: '3',
      title: 'Save Editable or Flattened PDF',
      description: 'Optionally enable Flatten form fields to lock answers onto pages permanently, then export via isolated Web Worker.',
    },
  ];

  const useCases = [
    {
      region: 'US' as const,
      title: 'US Onboarding & HR Consent Packets',
      description: 'Complete AcroForm W-9 preparation packets, employment agreements, and vendor applications securely on-device.',
    },
    {
      region: 'UK' as const,
      title: 'UK HMRC & Application Questionnaires',
      description: 'Fill interactive ISO A4 AcroForm checklists, select radio options, and lock entries prior to portal submission.',
    },
    {
      region: 'Canada' as const,
      title: 'Canadian Bilingual Declaration Forms',
      description: 'Enter English, French, or Arabic Unicode text fields smoothly and flatten final copies for records retention.',
    },
    {
      region: 'Australia' as const,
      title: 'Australian Government & Rental Applications',
      description: 'Fill interactive tenant and compliance PDFs locally without sharing driver details or income figures online.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Automated AcroForm Discovery',
      content: 'Parses PDFTextField, PDFCheckBox, PDFDropdown, PDFOptionList, and PDFRadioGroup dictionaries cleanly inside a Web Worker.',
    },
    {
      title: 'Multilingual & Arabic Appearance Shaping',
      content: 'Embeds Noto Sans and Noto Sans Arabic fonts automatically whenever non-ASCII or Arabic text is entered into form fields.',
    },
    {
      title: 'Optional Non-Editable Flattening',
      content: 'Calls form.flatten() on request to bake field appearances permanently into static page content streams.',
    },
    {
      title: '4× Memory Guard & Instant Worker Cancel',
      content: 'Validates estimated RAM headroom beforehand and lets you terminate the background worker immediately at any moment.',
    },
  ];

  const faqs = [
    {
      question: 'Which interactive PDF form fields are supported?',
      answer: 'PDFQuick Fill PDF Form supports standard AcroForm text inputs (single-line and multiline), checkboxes, dropdowns, option lists, and radio button groups.',
    },
    {
      question: 'What happens if my PDF is a scanned image without AcroForm fields?',
      answer: 'PDFQuick inspects the file honestly and alerts you when zero AcroForm fields exist, pointing you to Sign PDF or Financial PDF Form Filler instead of guessing layout boxes.',
    },
    {
      question: 'Should I flatten the form fields before sending?',
      answer: 'Enable Flatten form fields if you want recipients to see fixed answers that cannot be edited easily later; leave it unchecked to preserve editable inputs.',
    },
    {
      question: 'Are the personal or financial details I type transmitted online?',
      answer: 'No. Inspection, field population, Unicode font embedding, and PDF generation run strictly inside local browser memory.',
    },
  ];

  return (
    <ToolLayout
      tool={tool}
      directAnswerHeading="How Do You Fill Out Interactive PDF Forms Privately in Your Browser?"
      directAnswer="Open PDFQuick Fill PDF Form, select any PDF containing AcroForm inputs, type answers into the detected text boxes, checkboxes, dropdowns, or radio choices, optionally flatten fields to lock responses, and download locally with zero uploads."
      howToSteps={howToSteps}
      useCases={useCases}
      specsSummary={{
        supportedInputs: '1 unencrypted .pdf document with embedded AcroForm fields.',
        sizeAndMemoryLimit: 'Aligned with 4× browser RAM guard: up to 150–250 MB on desktop (600–1000 MB RAM) and 40–80 MB on mobile (160–320 MB RAM).',
        privacyGuarantee: '100% client-side execution inside an isolated Web Worker; zero uploads.',
      }}
      capabilities={{
        canDo: [
          'Detects and populates AcroForm text inputs, multiline fields, checkboxes, dropdowns, option lists, and radio groups',
          'Full Unicode & Arabic RTL appearance rendering via embedded Noto Sans fonts',
          'Optional form flattening to burn field values permanently onto pages',
        ],
        limitations: [
          'Requires standard AcroForm definitions; static scanned/flattened PDFs are flagged honestly with zero guessed boxes',
          'Encrypted PDFs must be unlocked first via Unlock PDF; XFA-only proprietary Adobe forms are unsupported',
        ],
      }}
      technicalIntro="Fill PDF Form inspects and populates AcroForm field objects inside an isolated browser Web Worker using pdf-lib:"
      technicalDetails={technicalDetails}
      troubleshooting={[
        {
          mistake: 'Uploading a scanned print-out PDF expecting automatic text boxes',
          fix: 'Scanned documents contain zero AcroForm metadata; use Sign PDF to place signatures or Financial PDF Form Filler to create clean worksheets.',
        },
        {
          mistake: 'Recipient modifying filled fields after delivery',
          fix: 'Enable "Flatten form fields" before saving so values become static page graphics.',
        },
        {
          mistake: 'Encrypted PDF form rejected during inspection',
          fix: 'Decrypt the document locally first using PDFQuick Unlock PDF.',
        },
      ]}
      faqs={faqs}
    >
      <FillPdfFormTool />
    </ToolLayout>
  );
};
