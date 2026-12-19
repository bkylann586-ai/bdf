# PDFQuick SEO / AEO / GEO Quality Pass
Date: 2026-12-19
Repository: bkylann586-ai/bdf
Baseline: main (read-only audit snapshot)
Working branch: seo/quality-pass-2026-12-19

## Scope and safety
- This work branch is separate from main. No deployment was triggered and no production files were changed.
- Preserve existing functionality, styling, browser-local processing, and every established canonical route.
- Do not restore Monetag. The owner cancelled it; any future monetization work must be AdSense-only and separately verified.
- Do not add paid APIs, subscriptions, external file-processing services, or server-side PDF uploads.
- Do not publish bank-specific landing pages that repeat the same generic workflow. The current app intentionally redirects legacy bank-detail URLs to the consolidated US-bank guide.

## Repository facts verified from main
- Repository: bkylann586-ai/bdf; default branch: main; public; approximately 25.6 MB.
- toolsCatalog.ts contains 23 core tool records. The app also has financial workflow pages, which explains the homepage's broader 25-tool/workflow wording; avoid calling all 25 entries independent tools until SITE_COUNTS and rendered catalog are reconciled.
- App.tsx contains the main tool routes plus financial, privacy, comparison, and guide routes.
- guidesBatch1.ts and guidesBatch2.ts contain 12 guide records (6 each), not 8. All 12 currently have reviewed: true and empty pendingTodos; PUBLISHED_GUIDES therefore includes all 12 unless the code changes.
- Each guide has English and Arabic content. Guide routes are generated dynamically by the prerender process.
- The checked-in public/sitemap.xml has 44 English and 44 Arabic core URLs (88 total); it does not list /guides URLs. This is a source parity fixture, not necessarily the final dist sitemap: scripts/prerender.mjs generates language sitemaps from getSitemapRoutesByLang() and PUBLISHED_GUIDES. Verify the built dist artifacts rather than manually appending guide URLs to public/sitemap.xml.
- The source sitemap currently lists the core routes, and scripts/prerender.mjs checks its EN/AR parity against BASE_CANONICAL_ROUTES before generating final artifacts.
- EN/AR metadata is generated per route by SeoMeta and SSR prerendering. The prerender script checks title/description presence, canonical presence, one H1, duplicate title/description, and noindex handling. However, its 60/160 length checks are currently only applied when locale is neither en nor ar; EN/AR length checks are not enforced by this guard.
- The homepage index.html template uses a broad title/description; this is expected to be overwritten per route by prerender. Confirm each final route HTML, not only index.html.
- seoOverrides.ts begins with NEEDS_NATIVE_REVIEW. This marker should be investigated and cleared only after the non-core locale overrides have actually been reviewed; do not bulk-enable languages as an SEO shortcut.
- Existing privacy and bank pages include explicit independence / non-affiliation wording. Keep it.
- Legacy individual bank routes are redirected to /banking/us-banks in vite.config.ts and normalized in App.tsx. Preserve this consolidation unless a proposed bank page offers genuinely different, verified instructions.

## Changes made on the isolated working branch
- Updated `src/pages/CompressPdfPage.tsx` to match the implementation in `src/lib/compressPdf.ts` and `src/lib/workers/compressPdfCore.ts`:
  - Clarified that Recommended/Balanced and Extreme recompress eligible embedded raster image objects while preserving vector text, links, and fonts.
  - Clarified that only the separate Flatten mode rasterizes full pages and makes text non-selectable.
  - Replaced the inaccurate blanket "Yes" answer to "without losing quality" with a mode-specific, qualified explanation.
  - Replaced generic IRCC 4 MB / Web Form 2 MB wording with account-specific limits: secure account 4 MB, IRCC Portal 5 MB, and some application types as low as 2 MB.
  - Replaced an absolute "100% browser RAM" guarantee with a scoped description of selected PDF bytes and the PDF-processing server.
- Added bilingual, clickable official-source links on the Compress PDF page to USCIS online filing guidance and IRCC file-size/reduction guidance, with a last-reviewed date and a note that portal limits belong to the receiving agency.
- Added required localized `directAnswer` summaries to all 12 guides (English + Arabic, 24 total).
- Reconciled the distinct content counts after checking the live site: the practical PDF guide catalog contains 12 guides (the `/guides` index), while the Banking & Finance hub contains 8 banking workflow guides and a separate unified guide with 5 U.S. bank-specific sections. `SITE_COUNTS.bankingGuides` correctly remains 8; `practicalGuides: 12` records the broader guide catalog without conflating the two. GuideArticlePage now renders a concise answer and the primary related-tool link immediately below the H1, before the narrative opening scenario.
- Added a prerender guard requiring every guide's localized direct answer to be present and no longer than 80 whitespace-delimited words.
- Tightened 13 long title/description strings in `src/lib/toolsCatalog.ts`. Static review of the 21 literal tool metadata records now shows no title above 60 characters and no description above 160 characters; the two additional core records inherit metadata from `src/lib/locales/seo/en.ts`.
- Updated prerender SEO length checks so every indexable locale is checked. Lengths now emit editorial warnings rather than failing builds, because character counts are not a reliable pixel-width predictor across languages.
- Added `.github/workflows/pdfquick-quality.yml` to run dependency installation, TypeScript checks, license audit + production SSR build, and Playwright Chromium E2E tests (with qpdf and poppler utilities). The repository has no committed npm lockfile, so CI uses `npm install` rather than `npm ci`.
- The first CI attempt exposed an existing peer-dependency conflict: Vite 8.4.x requires esbuild 0.27/0.28, while the project declared esbuild 0.25. Updated the declared dev dependency to `^0.28.0`; a new run against this final head is required before merge.
- This work remains isolated to `seo/quality-pass-2026-12-19`; `main` and production have not been changed.
- Static source checks completed: all 24 guide language variants have directAnswer fields; the 24 guide titles/descriptions are unique and within the 60/160 editorial targets; all 21 literal tool metadata entries are within the same targets after the corrections.
- Runtime validation is pending the pull-request CI run. A local clone/build could not be run in this environment because outbound GitHub access from the local shell is unavailable. Do not describe build, lint, license audit, or Playwright as passing until GitHub Actions reports success.

## Additional shared privacy FAQ correction
- Updated `src/lib/faqSchema.ts` (English and Arabic shared FAQs) to remove site-wide absolute claims that every byte, every user detail, and all page activity never leave the device.
- The revised copy distinguishes local PDF document processing from page resources and optional analytics/advertising, distinguishes OCR resource caching from document storage, and advises users to verify exported redactions and keep the original file.
- Updated English and Arabic homepage privacy FAQs and broad privacy badges to describe supported browser-local workflows without implying that every website request is local or offline.
- This wording is deliberately scoped; it does not claim a complete independent network-security audit of every tool or third-party page resource.

## High-priority content and trust findings
1. Compression copy corrections completed on this branch:
   - Matched the page and guide to the implementation: Lossless optimizes structure; Balanced/Recommended and Extreme recompress eligible embedded raster images while preserving vector text, links, and fonts; Flatten is the separate full-page rasterization mode.
   - Replaced the inaccurate blanket "without losing quality" answer with mode-specific trade-offs.
   - Aligned the UI step and guide labels to the actual presets (Balanced, Extreme, Lossless, Flatten).
   - Removed an unsupported fixed 40–75% savings estimate; actual savings are now described as dependent on source images and selected mode.
2. Jurisdiction-specific upload guidance:
   - USCIS online evidence guidance supports a 12 MB per-file cap; do not generalize this to every USCIS or lender workflow.
   - IRCC limits differ by account and application: secure account 4 MB, IRCC Portal 5 MB, and some application types can be as low as 2 MB.
   - Current page copy now says to check the exact official account/application instructions before submitting and to preserve readability. Add visible official-source links if the page design is extended to support them; this branch does not claim a universal cap.
3. Security/privacy language must be precise:
   - Avoid absolute claims such as "completely secure", "zero risk", "never", or guarantees beyond tested behavior.
   - Distinguish browser-local file processing from network requests for analytics, ads, fonts, or other page assets. The claim should be "the selected PDF bytes are processed locally" only where verified by tests.
   - Redaction claims need to distinguish real removal of underlying content from a visual black overlay. Keep the post-export verification steps and limitations visible.
4. Banking content must remain neutral and non-affiliated:
   - Never imply integration with Chase, Bank of America, Wells Fargo, Citi, or U.S. Bank.
   - Do not create near-duplicate bank-specific pages that only swap the bank name.
   - Focus on legitimate organization: combine consecutive statements, reorder, rotate, remove blank pages, compress for verified portal limits, and redact personal identifiers.
   - Explicitly prohibit altering balances, dates, or transactions.
5. Financial privacy guides should not claim to sanitize every possible hidden data source unless the actual export path and tests cover it. Explain what is removed and what remains.

## Existing 12-guide inventory and target intent
Use the current guide as the canonical target for each topic; build additional pages only where a separate search intent and unique workflow can be demonstrated.

| Guide slug | Main English intent cluster | Primary tool / route |
|---|---|---|
| merge-pdf-without-uploading | merge PDF files offline; combine PDFs without uploading; merge documents locally | /merge-pdf |
| compress-pdf-keep-text | compress PDF while keeping text searchable; compress scanned PDF; reduce PDF size locally | /compress-pdf |
| jpg-to-pdf-step-by-step | convert JPG photos/receipts to PDF; A4 or US Letter image-to-PDF | /images-to-pdf or /jpg-to-pdf |
| password-protect-pdf-limits | password protect PDF; AES-256 PDF encryption; owner permissions vs open password | /protect-pdf |
| redact-pdf-what-happens | redact PDF permanently; remove underlying text; verify redaction | /redact-pdf |
| local-vs-cloud-pdf-tools | local vs cloud PDF processing; browser privacy; offline PDF tools | /how-we-protect-privacy and /verify |
| financial-documents-privacy | redact bank statement PDF; remove PDF metadata before sharing; financial document privacy | /redact-pdf and /edit-pdf-metadata |
| split-large-pdf | split large PDF by page range; split into fixed chunks; local ZIP export | /split-pdf |
| repair-damaged-pdf | repair corrupted PDF locally; fix PDF xref / damaged structure | /repair-pdf |
| extract-pages-from-pdf | extract selected PDF pages; non-consecutive page extraction | /extract-pdf-pages |
| rotate-reorder-pdf-pages | rotate PDF pages permanently; reorder PDF pages offline | /rotate-pdf and /reorder-pdf-pages |
| arabic-ocr-pdf-limits | Arabic OCR PDF; searchable Arabic scans; Arabic-English OCR limitations | /ocr-pdf |

## Keyword and page architecture decision
- Tool pages own transactional intent ("merge PDF", "compress PDF", "redact PDF", etc.).
- Guides own explanatory/how-to intent and long-tail questions ("how to merge bank statements locally", "how to verify a redaction", "why OCR Arabic accuracy varies").
- Banking hub owns broad bank-statement organization intent; the US-bank guide owns the bank-name cluster in one neutral page.
- Privacy architecture and /verify own the proof/technical-trust cluster.
- Do not create separate pages for each bank unless a documented, bank-specific export or format difference changes the workflow.
- Avoid keyword stuffing and repeated bank names in every heading.
- Use natural question headings, concise answer-first passages, numbered steps, limitations, real tool links, and a small number of FAQs grounded in the page.
- Add breadcrumbs and Article/CollectionPage/WebApplication structured data only where the page visibly supports it. FAQPage structured data must match visible FAQs; do not promise a Featured Snippet or special Google display.
- Ensure internal links form a hub-and-spoke structure: tool <-> guide <-> banking/privacy hub, with descriptive anchors and no orphan guide.

## Implementation order
### P0 — Correctness and indexability
1. Build from the working branch and inspect every generated EN/AR route HTML.
2. Confirm 1 H1, unique title/description, canonical, robots, hreflang reciprocity, schema, and server-rendered visible content.
3. Extend title/description validation to EN and AR too (do not silently skip the main languages); use practical limits as editorial warnings, not hard failure for languages where character count is not a perfect pixel proxy.
4. Confirm generated sitemap-index.xml, sitemap-en.xml, sitemap-ar.xml include only published guides and canonical pages; check every listed URL returns 200 and canonical self-reference.
5. Confirm pending guides stay noindex and excluded from sitemap/navigation.
6. Validate 404 output is true HTTP 404 and noindex; verify no redirect loops or duplicate aliases.
7. Run the project's license audit, TypeScript lint, build/prerender, and Playwright E2E suites.

### P1 — Editorial and content correctness
1. Reconcile Compress PDF technical description across tool UI, FAQ, guide, and actual implementation.
2. Verify and cite official USCIS/IRCC upload limits; qualify portal-specific differences and record review date.
3. Review every bank statement claim for non-affiliation, non-falsification, and accurate file handling.
4. Audit all 12 guides in both languages for unsupported technical claims, grammar, duplicated passages, useful examples, correct links, accurate screenshots/alt text, and FAQs that answer distinct questions.
5. Replace invented or unverified "manual test" claims with reproducible project test evidence only. Automated tests should be labelled as automated tests, not human testing.

### P2 — Search intent and conversion
1. Refresh tool metadata from the actual tool behavior and primary search intent.
2. Make the first 50–80 words of each guide answer the query directly, then explain the workflow.
3. Put the relevant working tool CTA near the answer and again after the main steps.
4. Add examples only when they are genuinely different and technically correct.
5. Improve links between the 12 guides and their matching tools; ensure no guide is orphaned.
6. Use Search Console query/page data before creating new pages or changing keyword targets.

### P3 — Measurement
- Track impressions, clicks, CTR, average position, indexed status, and tool-start/download events per canonical route.
- Compare 28-day and 90-day periods; do not claim ranking improvement without Search Console evidence.
- Monitor Core Web Vitals and JS payload per route; keep PDF.js and OCR engines lazy-loaded where they are not needed.

## Official references checked for portal limits
- USCIS Online Filing Options: https://www.uscis.gov/online-filing-options (states evidence files must not exceed 12 MB).
- USCIS Tips for Filing Forms Online: https://www.uscis.gov/file-online/tips-filing-forms-online (repeats the 12 MB evidence limit).
- IRCC file-size limits by account: https://ircc.canada.ca/english/helpcentre/answer.asp?amp=&qnum=1123&top= (limits vary by account: secure account 4 MB, IRCC Portal 5 MB, citizenship 4 MB, asylum 4 MB, PR Portal 4 MB, new IRCC Portal 5 MB).
- IRCC reducing large documents: https://www.ircc.canada.ca/english/helpcentre/answer.asp?qnum=1213&top=23 (some application limits can be as low as 2 MB).
- IRCC combining files: https://www.ircc.canada.ca/english/helpcentre/answer.asp?qnum=1160&top= (one file per field in some workflows; size limits vary).

## Acceptance criteria before production
- No canonical route removed or renamed.
- No tool functionality changed as part of SEO-only edits.
- All 12 guides reviewed in English and Arabic; no unsupported claim or placeholder remains.
- Generated HTML and sitemap artifacts pass the project's build/prerender validations.
- TypeScript, license audit, and relevant E2E tests pass.
- Production deployment remains a separate, explicitly approved action.
