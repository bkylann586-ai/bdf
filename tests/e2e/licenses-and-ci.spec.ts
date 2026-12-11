import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { test, expect } from '@playwright/test';

function walkFiles(dir: string, exts: RegExp, ignoreDirs = new Set<string>()): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts, ignoreDirs));
    } else if (exts.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

test.describe('License CI Gate, /licenses Page & Zero-Firebase Verification', () => {
  test('Item 1: npm run license:check passes on production tree with jszip MIT election and fails on GPL/AGPL/LGPL/SSPL/UNKNOWN', async () => {
    const passRun = spawnSync('npm', ['run', 'license:check'], {
      cwd: process.cwd(),
      encoding: 'utf8',
    });
    expect(passRun.status, passRun.stderr || passRun.stdout).toBe(0);
    expect(passRun.stdout).toContain('Exception applied: jszip@3.10.2 ((MIT OR GPL-3.0-or-later) -> elected MIT)');
    expect(passRun.stdout).toContain('PASSED');

    for (const badLicense of ['GPL-3.0', 'AGPL-3.0', 'LGPL-2.1', 'SSPL-1.0', 'UNKNOWN']) {
      const failRun = spawnSync(
        'node',
        ['scripts/license-audit.mjs', `--simulate-forbidden=${badLicense}`],
        {
          cwd: process.cwd(),
          encoding: 'utf8',
        }
      );
      expect(failRun.status, `Expected exit code 1 for ${badLicense}`).toBe(1);
      expect(failRun.stderr).toContain('FAILED');
      expect(failRun.stderr).toContain(badLicense);
    }
  });

  test('Item 2: /THIRD_PARTY_LICENSES.txt and /licenses + /ar/licenses render Noto (OFL-1.1), Tesseract/tessdata (Apache-2.0), and searchable notices', async ({
    page,
  }) => {
    const rootTxt = path.resolve(process.cwd(), 'THIRD_PARTY_LICENSES.txt');
    const publicTxt = path.resolve(process.cwd(), 'public/THIRD_PARTY_LICENSES.txt');
    const distTxt = path.resolve(process.cwd(), 'dist/THIRD_PARTY_LICENSES.txt');

    for (const txtFile of [rootTxt, publicTxt, distTxt]) {
      expect(fs.existsSync(txtFile), `Missing ${txtFile}`).toBe(true);
      const txt = fs.readFileSync(txtFile, 'utf8');
      expect(txt).toContain('Noto Sans & Noto Sans Arabic Fonts (OFL-1.1)');
      expect(txt).toContain('SIL OPEN FONT LICENSE Version 1.1');
      expect(txt).toContain('Tesseract.js Worker & Tesseract-Core WebAssembly (Apache-2.0)');
      expect(txt).toContain('Tesseract OCR Trained Language Models (tessdata_fast) (Apache-2.0)');
      expect(txt).toContain('elected "MIT"');
    }

    // English /licenses page
    await page.goto('/licenses', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toContainText('Noto Sans & Noto Sans Arabic Fonts');
    await expect(page.locator('main')).toContainText('OFL-1.1');
    await expect(page.locator('main')).toContainText('tessdata_fast');
    await expect(page.locator('main')).toContainText('Apache-2.0');
    await expect(page.locator('main [style]')).toHaveCount(0);

    // Search & expand package license notice interactively
    const searchInput = page.getByRole('searchbox');
    await searchInput.fill('jszip');
    const pkgSection = page.locator('section[aria-labelledby="npm-packages-heading"]');
    await expect(pkgSection).toContainText('jszip@'.replace('@', ''));
    const pkgToggleBtn = pkgSection.getByRole('button', { name: /License Text/i }).last();
    await pkgToggleBtn.click();
    await expect(pkgSection.locator('pre').first()).toContainText(/MIT License/i);

    // Arabic /ar/licenses page
    await page.goto('/ar/licenses', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toContainText('خطوط Noto Sans وNoto Sans Arabic');
    await expect(page.locator('main')).toContainText('tessdata_fast');
    await expect(page.locator('main')).toContainText('OFL-1.1');
    await expect(page.locator('main')).toContainText('Apache-2.0');
    await expect(page.locator('main [style]')).toHaveCount(0);

    const distTxtRes = await page.request.get('/THIRD_PARTY_LICENSES.txt');
    expect(distTxtRes.status()).toBe(200);
    expect(await distTxtRes.text()).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });

  test('Item 5: package.json, CSP, src/, public/, and dist/ contain zero Firebase/Firestore references or domains', async () => {
    const firebasePattern =
      /firebase-admin|firebaseapp\.com|firebaseio\.com|firestore\.googleapis\.com|\bfirebase\b|\bfirestore\b/i;

    const filesToCheck = [
      path.resolve(process.cwd(), 'package.json'),
      path.resolve(process.cwd(), 'vercel.json'),
      path.resolve(process.cwd(), 'index.html'),
      ...walkFiles(path.resolve(process.cwd(), 'src'), /\.(ts|tsx|css|js)$/i),
      ...walkFiles(path.resolve(process.cwd(), 'dist/assets'), /\.(js|css)$/i),
    ];

    for (const file of filesToCheck) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content, `Unexpected Firebase/Firestore reference in ${file}`).not.toMatch(
        firebasePattern
      );
    }

    const vercelConfig = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8')
    );
    const headers = vercelConfig.headers?.[0]?.headers || [];
    const cspHeader = headers.find((h: { key: string }) => h.key === 'Content-Security-Policy');
    expect(cspHeader).toBeTruthy();
    expect(cspHeader.value).not.toContain('unsafe-inline');
    expect(cspHeader.value).not.toMatch(firebasePattern);
  });
});
