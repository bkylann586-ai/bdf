import { OcrLanguageCode } from '../types';

export const OCR_LANGUAGE_OPTIONS: {
  code: OcrLanguageCode;
  label: string;
  nativeHint: string;
}[] = [
  { code: 'eng', label: 'English', nativeHint: 'eng' },
  { code: 'ara', label: 'Arabic (العربية)', nativeHint: 'ara' },
  { code: 'spa', label: 'Spanish (Español)', nativeHint: 'spa' },
  { code: 'fra', label: 'French (Français)', nativeHint: 'fra' },
  { code: 'deu', label: 'German (Deutsch)', nativeHint: 'deu' },
  { code: 'eng+ara', label: 'English + Arabic', nativeHint: 'eng+ara' },
  { code: 'eng+spa', label: 'English + Spanish', nativeHint: 'eng+spa' },
  { code: 'eng+fra', label: 'English + French', nativeHint: 'eng+fra' },
];
