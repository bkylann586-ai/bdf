#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { runLicenseAudit } from './license-audit.mjs';

const LICENSE_FILE_CANDIDATES = [
  'LICENSE',
  'LICENSE.md',
  'LICENSE.markdown',
  'LICENSE.txt',
  'LICENSE-MIT',
  'LICENSE-MIT.txt',
  'LICENCE',
  'LICENCE.txt',
  'COPYING',
  'COPYING.txt',
  'NOTICE',
];

const SIL_OFL_1_1_NOTICE = `Copyright 2015-2020 Google LLC (Noto Sans, Noto Sans Arabic & Noto Sans Devanagari Fonts).

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org

-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and licenses cannot be
covered under any other license. The requirement for fonts to remain
under this license does not apply to any document created using the
fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the Copyright
Holder. This restriction applies only to the primary font name as
presented to the user.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to endorse or promote products derived from
this Font Software without specific prior written permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed using this same license, and may not be distributed
under any other license. The requirement for fonts to remain under this
license does not apply to any document created using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.`;

function readPackageLicenseText(pkg) {
  if (!pkg.dir || !fs.existsSync(pkg.dir)) {
    return {
      sourceFile: 'package.json',
      text: `Declared license in package.json: ${pkg.effectiveLicense}`,
    };
  }

  const entries = fs.readdirSync(pkg.dir);
  const candidateMap = new Map(entries.map((e) => [e.toLowerCase(), e]));

  let foundFile = null;
  for (const name of LICENSE_FILE_CANDIDATES) {
    const actual = candidateMap.get(name.toLowerCase());
    if (actual) {
      foundFile = actual;
      break;
    }
  }

  if (!foundFile) {
    const pkgJson = JSON.parse(fs.readFileSync(path.join(pkg.dir, 'package.json'), 'utf8'));
    const authorText =
      typeof pkgJson.author === 'string'
        ? pkgJson.author
        : pkgJson.author?.name || 'Upstream Contributors';
    return {
      sourceFile: 'package.json (no standalone LICENSE file shipped in npm tarball)',
      text: [
        `Package: ${pkg.name}@${pkg.version}`,
        `Declared License (package.json): ${pkg.effectiveLicense}`,
        `Author: ${authorText}`,
        pkg.homepage ? `Homepage: ${pkg.homepage}` : '',
        pkg.repository ? `Repository: ${pkg.repository}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    };
  }

  let rawText = fs.readFileSync(path.join(pkg.dir, foundFile), 'utf8').replace(/\r\n/g, '\n').trim();

  // For dual-licensed JSZip, retain the MIT section and document the formal MIT election.
  if (pkg.name === 'jszip' && pkg.exception) {
    const gplMarker = rawText.indexOf('GPL version 3');
    if (gplMarker > 0) {
      rawText = [
        `[PDFQuick License Election Note: JSZip is dual-licensed "${pkg.rawLicense}". PDFQuick elects the MIT License below.]`,
        '',
        rawText.slice(0, gplMarker).trim(),
      ].join('\n');
    }
  }

  return {
    sourceFile: foundFile,
    text: rawText,
  };
}

function collectEmbeddedAssets(rootDir) {
  const fontsDir = path.join(rootDir, 'public', 'fonts');
  const tessDir = path.join(rootDir, 'public', 'tesseract');
  const tessdataDir = path.join(tessDir, 'tessdata');

  const fontFiles = fs.existsSync(fontsDir)
    ? fs
        .readdirSync(fontsDir)
        .filter((f) => /\.(ttf|woff2)$/i.test(f))
        .sort()
        .map((f) => `/public/fonts/${f}`)
    : [];

  const tesseractEngineFiles = fs.existsSync(tessDir)
    ? fs
        .readdirSync(tessDir)
        .filter((f) => /\.(js|wasm)$/i.test(f))
        .sort()
        .map((f) => `/public/tesseract/${f}`)
    : [];

  const tessdataFiles = fs.existsSync(tessdataDir)
    ? fs
        .readdirSync(tessdataDir)
        .filter((f) => f.endsWith('.traineddata.gz'))
        .sort()
        .map((f) => `/public/tesseract/tessdata/${f}`)
    : [];

  const tesseractLicensePath = path.join(rootDir, 'node_modules', 'tesseract.js', 'LICENSE.md');
  const tesseractCoreLicensePath = path.join(rootDir, 'node_modules', 'tesseract.js-core', 'LICENSE');
  const apacheText = fs.existsSync(tesseractCoreLicensePath)
    ? fs.readFileSync(tesseractCoreLicensePath, 'utf8').replace(/\r\n/g, '\n').trim()
    : fs.existsSync(tesseractLicensePath)
      ? fs.readFileSync(tesseractLicensePath, 'utf8').replace(/\r\n/g, '\n').trim()
      : 'Apache License, Version 2.0 (https://www.apache.org/licenses/LICENSE-2.0)';

  const qpdfLicensePath = path.join(rootDir, 'node_modules', '@mssio', 'qpdf-wasm', 'LICENSE');
  const qpdfLicenseText = fs.existsSync(qpdfLicensePath)
    ? fs.readFileSync(qpdfLicensePath, 'utf8').replace(/\r\n/g, '\n').trim()
    : apacheText;

  return [
    {
      id: 'noto-fonts',
      name: 'Noto Sans & Noto Sans Arabic Fonts',
      nameAr: 'خطوط Noto Sans وNoto Sans Arabic',
      license: 'OFL-1.1',
      upstream: 'https://fonts.google.com/noto',
      copyright: 'Copyright 2015-2020 Google LLC',
      files: fontFiles.filter((f) => !f.toLowerCase().includes('devanagari')),
      purposeEn:
        'Embedded client-side typography and PDF Unicode/Arabic glyph embedding without downloading external CDN font files.',
      purposeAr:
        'خطوط مدمجة محلياً لواجهة التطبيق وتضمين الحروف العربية واللاتينية داخل ملفات PDF دون أي اتصال بخوادم خارجية.',
      text: SIL_OFL_1_1_NOTICE,
    },
    {
      id: 'noto-sans-devanagari',
      name: 'Noto Sans Devanagari Font',
      nameAr: 'خط Noto Sans Devanagari',
      license: 'OFL-1.1',
      upstream: 'https://fonts.google.com/noto/specimen/Noto+Sans+Devanagari',
      copyright: 'Copyright 2015-2020 Google LLC',
      files: fontFiles.filter((f) => f.toLowerCase().includes('devanagari')),
      purposeEn:
        'Embedded Devanagari font asset for Hindi UI rendering and Unicode Devanagari PDF output generation.',
      purposeAr:
        'خط مدمج محلياً لدعم عرض النصوص الهندية (Devanagari) في الواجهة وتضمينها داخل ملفات PDF.',
      text: SIL_OFL_1_1_NOTICE,
    },
    {
      id: 'tesseract-ocr-engine',
      name: 'Tesseract.js Worker & Tesseract-Core WebAssembly',
      nameAr: 'محرك Tesseract.js ومترجم WebAssembly الأساسي',
      license: 'Apache-2.0',
      upstream: 'https://github.com/naptha/tesseract.js',
      copyright: 'Copyright 2015-2024 Tesseract.js Contributors / Tesseract OCR Authors',
      files: tesseractEngineFiles,
      purposeEn:
        'Self-hosted offline OCR Web Worker and SIMD/LSTM WebAssembly runtime bundled under /tesseract/.',
      purposeAr:
        'مشغّل التعرف الضوئي على النصوص (OCR) وملفات WebAssembly المستضافة محلياً داخل /tesseract/ للعمل دون اتصال.',
      text: apacheText,
    },
    {
      id: 'tesseract-tessdata',
      name: 'Tesseract OCR Trained Language Models (tessdata_fast)',
      nameAr: 'نماذج لغات التعرف الضوئي tessdata_fast (العربية والإنجليزية واللغات المدعومة)',
      license: 'Apache-2.0',
      upstream: 'https://github.com/tesseract-ocr/tessdata_fast',
      copyright: 'Copyright Google / Tesseract OCR Project',
      files: tessdataFiles,
      purposeEn:
        'Offline compressed LSTM language recognition data files (Arabic, English, French, German, Spanish).',
      purposeAr:
        'بيانات تدريب LSTM المضغوطة للعمل دون اتصال للغات: العربية والإنجليزية والفرنسية والألمانية والإسبانية.',
      text: [
        'Tesseract OCR tessdata_fast Language Data Files',
        'Upstream repository: https://github.com/tesseract-ocr/tessdata_fast',
        'License: Apache License, Version 2.0',
        `Bundled archives (${tessdataFiles.length}): ${tessdataFiles.map((f) => path.basename(f)).join(', ')}`,
        '',
        apacheText,
      ].join('\n'),
    },
    {
      id: 'qpdf-wasm',
      name: 'QPDF WebAssembly (@mssio/qpdf-wasm)',
      nameAr: 'محرك QPDF WebAssembly لإصلاح ملفات PDF والتشفير',
      license: 'Apache-2.0',
      upstream: 'https://github.com/qpdf/qpdf',
      copyright: 'Copyright QPDF Contributors & @mssio/qpdf-wasm Authors',
      files: ['/node_modules/@mssio/qpdf-wasm'],
      purposeEn:
        'Local browser WebAssembly engine powering PDF structural repair, encryption, and password unlocking.',
      purposeAr:
        'محرك WebAssembly محلي داخل المتصفح لإصلاح ملفات PDF التالفة وحماية الملفات وفك قفلها.',
      text: qpdfLicenseText,
    },
  ];
}

export function generateThirdPartyLicenses({ rootDir = process.cwd() } = {}) {
  const audit = runLicenseAudit({ rootDir });
  if (!audit.passed) {
    throw new Error(
      `License audit failed with ${audit.violations.length} disallowed dependency violation(s). Aborting THIRD_PARTY_LICENSES generation.`
    );
  }

  const textPool = [];
  const textIndexByContent = new Map();

  const internText = (txt) => {
    const normalized = String(txt || '').trim();
    if (textIndexByContent.has(normalized)) {
      return textIndexByContent.get(normalized);
    }
    const idx = textPool.length;
    textPool.push(normalized);
    textIndexByContent.set(normalized, idx);
    return idx;
  };

  const packageEntries = audit.packages.map((pkg) => {
    const { sourceFile, text } = readPackageLicenseText(pkg);
    const textIndex = internText(text);
    return {
      name: pkg.name,
      version: pkg.version,
      license: pkg.effectiveLicense,
      rawLicense: pkg.rawLicense,
      isDirect: pkg.via.startsWith('(root) -> ') && pkg.via.split(' -> ').length === 2,
      via: pkg.via,
      sourceFile,
      homepage: pkg.homepage || '',
      repository: pkg.repository || '',
      exceptionNote: pkg.exception ? pkg.exception.reason : '',
      textIndex,
      fullText: text,
    };
  });

  const embeddedAssets = collectEmbeddedAssets(rootDir).map((asset) => {
    const textIndex = internText(asset.text);
    return {
      id: asset.id,
      name: asset.name,
      nameAr: asset.nameAr,
      license: asset.license,
      upstream: asset.upstream,
      copyright: asset.copyright,
      files: asset.files,
      purposeEn: asset.purposeEn,
      purposeAr: asset.purposeAr,
      textIndex,
      fullText: asset.text,
    };
  });

  // Render human-readable verbatim THIRD_PARTY_LICENSES.txt
  const lines = [
    '================================================================================',
    'PDFQuick — THIRD-PARTY SOFTWARE & EMBEDDED ASSET LICENSES',
    '================================================================================',
    `Total Checked Production npm Packages (Direct + Transitive): ${packageEntries.length}`,
    `Total Embedded Asset Bundles (Fonts, Tesseract/tessdata, WASM): ${embeddedAssets.length}`,
    `Documented Dual-License Elections: ${audit.exceptionsApplied.length}`,
    'Compliance Policy: Zero unapproved GPL / AGPL / LGPL / SSPL / UNKNOWN packages.',
    '',
    'DOCUMENTED LICENSE ELECTIONS:',
    ...audit.exceptionsApplied.map(
      (exc) => `- ${exc.package}: raw="${exc.rawLicense}" -> elected "${exc.electedLicense}" (${exc.reason})`
    ),
    '',
    '================================================================================',
    'SECTION 1: EMBEDDED FONTS, OCR ENGINE, LANGUAGE PACKS & WASM ASSETS',
    '================================================================================',
  ];

  for (const asset of embeddedAssets) {
    lines.push('');
    lines.push(`--- ${asset.name} (${asset.license}) ---`);
    lines.push(`Upstream: ${asset.upstream}`);
    lines.push(`Copyright: ${asset.copyright}`);
    lines.push(`Bundled Paths (${asset.files.length}): ${asset.files.join(', ')}`);
    lines.push('');
    lines.push(asset.fullText);
    lines.push('');
    lines.push('--------------------------------------------------------------------------------');
  }

  lines.push('');
  lines.push('================================================================================');
  lines.push('SECTION 2: PRODUCTION NPM PACKAGES (DIRECT & TRANSITIVE)');
  lines.push('================================================================================');

  for (const entry of packageEntries) {
    lines.push('');
    lines.push(`Package: ${entry.name}`);
    lines.push(`Version: ${entry.version}`);
    lines.push(
      `License: ${entry.license}${entry.rawLicense !== entry.license ? ` (upstream: ${entry.rawLicense})` : ''}`
    );
    lines.push(`Notice Source: ${entry.sourceFile}`);
    lines.push(`Dependency Path: ${entry.via}`);
    if (entry.homepage) lines.push(`Homepage: ${entry.homepage}`);
    if (entry.exceptionNote) lines.push(`Election Note: ${entry.exceptionNote}`);
    lines.push('');
    lines.push(entry.fullText);
    lines.push('');
    lines.push('--------------------------------------------------------------------------------');
  }

  const txtContent = `${lines.join('\n')}\n`;

  const rootTxtPath = path.join(rootDir, 'THIRD_PARTY_LICENSES.txt');
  const publicTxtPath = path.join(rootDir, 'public', 'THIRD_PARTY_LICENSES.txt');
  fs.writeFileSync(rootTxtPath, txtContent, 'utf8');
  fs.writeFileSync(publicTxtPath, txtContent, 'utf8');

  const compactPackages = packageEntries.map(
    ({ fullText: _omit, ...rest }) => rest
  );
  const compactAssets = embeddedAssets.map(
    ({ fullText: _omit, ...rest }) => rest
  );

  const tsContent = `// AUTO-GENERATED BY scripts/generate-third-party-licenses.mjs. DO NOT EDIT MANUALLY.
// Run \`npm run licenses:generate\` after changing dependencies or embedded assets.

export interface ThirdPartyPackageLicense {
  name: string;
  version: string;
  license: string;
  rawLicense: string;
  isDirect: boolean;
  via: string;
  sourceFile: string;
  homepage: string;
  repository: string;
  exceptionNote: string;
  textIndex: number;
}

export interface EmbeddedAssetLicense {
  id: string;
  name: string;
  nameAr: string;
  license: string;
  upstream: string;
  copyright: string;
  files: string[];
  purposeEn: string;
  purposeAr: string;
  textIndex: number;
}

export interface ThirdPartyLicenseSummary {
  totalPackages: number;
  directPackages: number;
  transitivePackages: number;
  embeddedAssetsCount: number;
  licenseBreakdown: Record<string, number>;
  exceptionsApplied: Array<{
    package: string;
    rawLicense: string;
    electedLicense: string;
    reason: string;
  }>;
}

export const THIRD_PARTY_LICENSE_SUMMARY: ThirdPartyLicenseSummary = ${JSON.stringify(
    {
      totalPackages: compactPackages.length,
      directPackages: compactPackages.filter((p) => p.isDirect).length,
      transitivePackages: compactPackages.filter((p) => !p.isDirect).length,
      embeddedAssetsCount: compactAssets.length,
      licenseBreakdown: audit.licenseBreakdown,
      exceptionsApplied: audit.exceptionsApplied,
    },
    null,
    2
  )};

export const THIRD_PARTY_EMBEDDED_ASSETS: EmbeddedAssetLicense[] = ${JSON.stringify(
    compactAssets,
    null,
    2
  )};

export const THIRD_PARTY_PACKAGES: ThirdPartyPackageLicense[] = ${JSON.stringify(
    compactPackages,
    null,
    2
  )};

export const THIRD_PARTY_LICENSE_TEXTS: string[] = ${JSON.stringify(textPool, null, 2)};
`;

  const tsOutputPath = path.join(rootDir, 'src', 'lib', 'generatedThirdPartyLicenses.ts');
  fs.writeFileSync(tsOutputPath, tsContent, 'utf8');

  return {
    totalPackages: compactPackages.length,
    embeddedAssetsCount: compactAssets.length,
    uniqueLicenseTextsCount: textPool.length,
    txtBytes: Buffer.byteLength(txtContent, 'utf8'),
    tsBytes: Buffer.byteLength(tsContent, 'utf8'),
  };
}

const isEntrypoint =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const stats = generateThirdPartyLicenses({ rootDir: process.cwd() });
  console.log(
    `[licenses:generate] Generated THIRD_PARTY_LICENSES.txt (${(stats.txtBytes / 1024).toFixed(1)} KB) and src/lib/generatedThirdPartyLicenses.ts (${(stats.tsBytes / 1024).toFixed(1)} KB) for ${stats.totalPackages} packages + ${stats.embeddedAssetsCount} embedded assets (${stats.uniqueLicenseTextsCount} deduplicated texts).`
  );
}
