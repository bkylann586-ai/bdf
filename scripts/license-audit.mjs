#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Explicit, audited license exception registry for production dependencies.
 * Every exception must match both package name and exact upstream license string.
 */
export const DOCUMENTED_LICENSE_EXCEPTIONS = {
  jszip: {
    expectedRawLicense: '(MIT OR GPL-3.0-or-later)',
    electedLicense: 'MIT',
    reason:
      'JSZip is explicitly dual-licensed ("At your choice you may use it under the MIT license *or* the GPLv3 license"). PDFQuick elects MIT and excludes GPLv3.',
    sourceFile: 'node_modules/jszip/LICENSE.markdown',
  },
};

const FORBIDDEN_LICENSE_PATTERNS = [
  { label: 'AGPL', regex: /(?:^|[^a-z])agpl(?:[^a-z]|$)/i },
  { label: 'LGPL', regex: /(?:^|[^a-z])lgpl(?:[^a-z]|$)/i },
  { label: 'SSPL', regex: /(?:^|[^a-z])sspl(?:[^a-z]|$)/i },
  { label: 'GPL', regex: /(?:^|[^a-z])gpl(?:[^a-z]|$)/i },
  { label: 'UNKNOWN', regex: /(?:^|[^a-z])(unknown|missing|unlicensed|proprietary)(?:[^a-z]|$)/i },
];

export function normalizeRawLicense(pkgJson) {
  if (!pkgJson || typeof pkgJson !== 'object') return 'UNKNOWN';
  if (typeof pkgJson.license === 'string' && pkgJson.license.trim()) {
    return pkgJson.license.trim();
  }
  if (pkgJson.license && typeof pkgJson.license === 'object' && pkgJson.license.type) {
    return String(pkgJson.license.type).trim();
  }
  if (Array.isArray(pkgJson.licenses) && pkgJson.licenses.length > 0) {
    const joined = pkgJson.licenses
      .map((entry) => (typeof entry === 'string' ? entry : entry?.type || ''))
      .filter(Boolean)
      .join(' OR ');
    if (joined) return joined;
  }
  return 'UNKNOWN';
}

export function detectForbiddenTags(licenseExpression) {
  const value = String(licenseExpression || '').trim() || 'UNKNOWN';
  const hits = [];
  for (const rule of FORBIDDEN_LICENSE_PATTERNS) {
    if (rule.regex.test(value)) {
      hits.push(rule.label);
    }
  }
  return hits;
}

function resolvePackageDir(pkgName, fromDir, rootNodeModules) {
  let cursor = path.resolve(fromDir);
  while (true) {
    const candidate = path.join(cursor, 'node_modules', pkgName);
    if (fs.existsSync(path.join(candidate, 'package.json'))) {
      return candidate;
    }
    const parent = path.dirname(cursor);
    if (parent === cursor) break;
    if (cursor.length < path.dirname(rootNodeModules).length) break;
    cursor = parent;
  }

  const fallback = path.join(rootNodeModules, pkgName);
  if (fs.existsSync(path.join(fallback, 'package.json'))) {
    return fallback;
  }
  return null;
}

export function collectProductionDependencies(rootDir = process.cwd()) {
  const rootPkgPath = path.join(rootDir, 'package.json');
  const rootNodeModules = path.join(rootDir, 'node_modules');
  const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, 'utf8'));

  const visitedDirs = new Set();
  const discoveredByKey = new Map();
  const missingPackages = [];

  const queue = Object.entries(rootPkg.dependencies || {}).map(([name, range]) => ({
    name,
    requestedRange: String(range),
    fromDir: rootDir,
    via: ['(root)'],
  }));

  while (queue.length > 0) {
    const current = queue.shift();
    const pkgDir = resolvePackageDir(current.name, current.fromDir, rootNodeModules);
    if (!pkgDir) {
      missingPackages.push({ name: current.name, via: current.via });
      continue;
    }

    const realPkgDir = fs.realpathSync(pkgDir);
    if (visitedDirs.has(realPkgDir)) {
      continue;
    }
    visitedDirs.add(realPkgDir);

    const pkgJsonPath = path.join(realPkgDir, 'package.json');
    const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
    const version = String(pkgJson.version || '0.0.0');
    const key = `${pkgJson.name || current.name}@${version}`;
    const rawLicense = normalizeRawLicense(pkgJson);

    if (!discoveredByKey.has(key)) {
      discoveredByKey.set(key, {
        key,
        name: String(pkgJson.name || current.name),
        version,
        rawLicense,
        dir: realPkgDir,
        via: current.via.join(' -> '),
        repository:
          typeof pkgJson.repository === 'string'
            ? pkgJson.repository
            : pkgJson.repository?.url || '',
        homepage: typeof pkgJson.homepage === 'string' ? pkgJson.homepage : '',
      });
    }

    const childDeps = Object.entries(pkgJson.dependencies || {});
    for (const [depName, depRange] of childDeps) {
      queue.push({
        name: depName,
        requestedRange: String(depRange),
        fromDir: realPkgDir,
        via: [...current.via, key],
      });
    }
  }

  return {
    packages: Array.from(discoveredByKey.values()).sort((a, b) => a.key.localeCompare(b.key)),
    missingPackages,
  };
}

export function evaluateLicensePolicy(packages, extraTestPackages = []) {
  const allPackages = [...packages, ...extraTestPackages];
  const violations = [];
  const exceptionsApplied = [];
  const compliantPackages = [];

  for (const pkg of allPackages) {
    const exception = DOCUMENTED_LICENSE_EXCEPTIONS[pkg.name];
    let effectiveLicense = pkg.rawLicense;
    let exceptionApplied = null;

    if (exception && pkg.rawLicense === exception.expectedRawLicense) {
      effectiveLicense = exception.electedLicense;
      exceptionApplied = {
        package: pkg.key,
        rawLicense: pkg.rawLicense,
        electedLicense: exception.electedLicense,
        reason: exception.reason,
      };
      exceptionsApplied.push(exceptionApplied);
    }

    const forbiddenHits = detectForbiddenTags(effectiveLicense);
    const enriched = {
      ...pkg,
      effectiveLicense,
      exception: exceptionApplied,
      forbiddenHits,
    };

    if (forbiddenHits.length > 0) {
      violations.push(enriched);
    } else {
      compliantPackages.push(enriched);
    }
  }

  return {
    passed: violations.length === 0,
    totalCount: allPackages.length,
    compliantPackages,
    exceptionsApplied,
    violations,
  };
}

export function runLicenseAudit({ rootDir = process.cwd(), extraTestPackages = [] } = {}) {
  const { packages, missingPackages } = collectProductionDependencies(rootDir);
  const evaluation = evaluateLicensePolicy(packages, extraTestPackages);
  const licenseBreakdown = {};

  for (const pkg of [...evaluation.compliantPackages, ...evaluation.violations]) {
    licenseBreakdown[pkg.effectiveLicense] = (licenseBreakdown[pkg.effectiveLicense] || 0) + 1;
  }

  const passed = evaluation.passed && missingPackages.length === 0;
  return {
    passed,
    totalProductionPackages: evaluation.totalCount,
    missingPackages,
    exceptionsApplied: evaluation.exceptionsApplied,
    violations: evaluation.violations,
    packages: evaluation.compliantPackages,
    licenseBreakdown,
  };
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const simArg = args.find((a) => a.startsWith('--simulate-forbidden='));
  const extraTestPackages = [];

  if (simArg) {
    const simulatedLicense = simArg.slice('--simulate-forbidden='.length).trim() || 'UNKNOWN';
    extraTestPackages.push({
      key: `simulated-forbidden-pkg@0.0.0`,
      name: 'simulated-forbidden-pkg',
      version: '0.0.0',
      rawLicense: simulatedLicense,
      dir: '',
      via: '(root) -> --simulate-forbidden',
      repository: '',
      homepage: '',
    });
  }

  const report = runLicenseAudit({ rootDir: process.cwd(), extraTestPackages });

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `[license-audit] Audited ${report.totalProductionPackages} production packages (direct + transitive).`
    );
    if (report.exceptionsApplied.length > 0) {
      for (const exc of report.exceptionsApplied) {
        console.log(
          `[license-audit] Exception applied: ${exc.package} (${exc.rawLicense} -> elected ${exc.electedLicense})`
        );
      }
    }
    if (report.missingPackages.length > 0) {
      console.error('[license-audit] Missing packages in node_modules:', report.missingPackages);
    }
    if (report.violations.length > 0) {
      console.error('[license-audit] FAILED — Disallowed license(s) detected:');
      for (const v of report.violations) {
        console.error(
          `  - ${v.key} | license="${v.rawLicense}" | flagged=${v.forbiddenHits.join(',')} | via=${v.via}`
        );
      }
    } else {
      console.log('[license-audit] PASSED — Zero unapproved GPL/AGPL/LGPL/SSPL/UNKNOWN licenses.');
    }
  }

  if (!report.passed) {
    process.exit(1);
  }
}

const isEntrypoint =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  main();
}
