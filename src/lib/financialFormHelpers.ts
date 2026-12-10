import { FinancialTemplateId, FinancialTemplateMeta } from '../types';
import { FINANCIAL_TEMPLATES_AR } from './financialTemplatesAr';

export type FinancialPaperSize = 'letter' | 'a4';
export type WorksheetPdfLanguage = 'en' | 'ar';

export interface FinancialSummaryMetric {
  label: string;
  value: string;
  tone?: 'neutral' | 'positive' | 'negative' | 'warning';
}

export function sanitizeWinAnsiText(input: string): { text: string; replacedUnsupported: boolean } {
  const normalized = (input || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ');

  let replacedUnsupported = false;
  let out = '';
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    if (code === 10 || code === 13 || (code >= 32 && code <= 126) || (code >= 160 && code <= 255)) {
      out += normalized[i];
    } else {
      replacedUnsupported = true;
      out += '?';
    }
  }
  return { text: out, replacedUnsupported };
}

export function normalizeLocalizedNumberText(raw: string): string {
  return (raw || '')
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0))
    .replace(/\u066B/g, '.')
    .replace(/\u066C/g, '')
    .replace(/\u060C/g, '')
    .replace(/\u2212/g, '-');
}

export function parseUsdAmount(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = normalizeLocalizedNumberText(raw).replace(/[$,\s%\u066A]/g, '');
  if (!cleaned || cleaned === '-' || cleaned === '.') return 0;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatUsd(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-$${formatted}` : `$${formatted}`;
}

export function detectSensitiveCredentialInput(values: Record<string, string>): string[] {
  const warnings: string[] = [];
  const ssnRegex = /\b\d{3}-\d{2}-\d{4}\b/;
  const cardRegex = /\b(?:\d[ -]*?){13,19}\b/;

  for (const [key, val] of Object.entries(values)) {
    if (!val || !val.trim()) continue;
    if (ssnRegex.test(val)) {
      warnings.push(
        `Field "${key}" resembles a Social Security Number (XXX-XX-XXXX). Remove SSNs—helper forms should never store government tax IDs.`
      );
    } else if (cardRegex.test(val.trim())) {
      const digitsOnly = val.replace(/\D/g, '');
      if (digitsOnly.length >= 13 && digitsOnly.length <= 19) {
        warnings.push(
          `Field "${key}" resembles a payment card or full bank account number. Replace with a non-sensitive nickname instead.`
        );
      }
    }
  }
  return warnings;
}

export function computeFinancialSummary(
  templateId: FinancialTemplateId,
  values: Record<string, string>
): FinancialSummaryMetric[] {
  switch (templateId) {
    case 'personal-financial-information': {
      const totalAssets =
        parseUsdAmount(values.cashCheckingSavings) +
        parseUsdAmount(values.retirementAccounts) +
        parseUsdAmount(values.marketableSecurities) +
        parseUsdAmount(values.realEstateEstimatedValue);
      const totalLiabilities =
        parseUsdAmount(values.mortgageBalance) +
        parseUsdAmount(values.autoAndInstallmentLoans) +
        parseUsdAmount(values.revolvingCreditBalances) +
        parseUsdAmount(values.studentLoansBalance);
      const netWorth = totalAssets - totalLiabilities;
      return [
        { label: 'Total Assets (USD)', value: formatUsd(totalAssets), tone: 'neutral' },
        { label: 'Total Liabilities (USD)', value: formatUsd(totalLiabilities), tone: 'neutral' },
        {
          label: 'Estimated Net Worth (USD)',
          value: formatUsd(netWorth),
          tone: netWorth >= 0 ? 'positive' : 'negative',
        },
      ];
    }

    case 'income-and-expense-statement': {
      const totalIncome =
        parseUsdAmount(values.grossSalaryWages) +
        parseUsdAmount(values.freelance1099Income) +
        parseUsdAmount(values.rentalAndInvestmentIncome);
      const totalOutflows =
        parseUsdAmount(values.payrollIncomeTaxes) +
        parseUsdAmount(values.housingRentOrMortgage) +
        parseUsdAmount(values.utilitiesAndInsurance) +
        parseUsdAmount(values.foodTransportationDebt);
      const netCashFlow = totalIncome - totalOutflows;
      return [
        { label: 'Total Gross Income (USD)', value: formatUsd(totalIncome), tone: 'neutral' },
        { label: 'Taxes & Expenses (USD)', value: formatUsd(totalOutflows), tone: 'neutral' },
        {
          label: 'Net Cash Flow (USD)',
          value: formatUsd(netCashFlow),
          tone: netCashFlow >= 0 ? 'positive' : 'negative',
        },
      ];
    }

    case 'monthly-budget': {
      const netIncome = parseUsdAmount(values.netTakeHomePay);
      const totalAllocated =
        parseUsdAmount(values.housingPlanned) +
        parseUsdAmount(values.groceriesPlanned) +
        parseUsdAmount(values.transportAndFuel) +
        parseUsdAmount(values.emergencyAndRetirement) +
        parseUsdAmount(values.extraDebtPaydown);
      const remaining = netIncome - totalAllocated;
      return [
        { label: 'Net Take-Home Pay (USD)', value: formatUsd(netIncome), tone: 'neutral' },
        { label: 'Planned Allocations (USD)', value: formatUsd(totalAllocated), tone: 'neutral' },
        {
          label: remaining >= 0 ? 'Unallocated Surplus (USD)' : 'Over-Budget Deficit (USD)',
          value: formatUsd(remaining),
          tone: remaining >= 0 ? 'positive' : 'negative',
        },
      ];
    }

    case 'business-financial-information': {
      const revenue = parseUsdAmount(values.grossReceiptsSales);
      const costs =
        parseUsdAmount(values.costOfGoodsSold) +
        parseUsdAmount(values.payrollAndBenefits) +
        parseUsdAmount(values.rentOverheadUtilities);
      const operatingNet = revenue - costs;
      const liquidPosition =
        parseUsdAmount(values.operatingCashBalance) +
        parseUsdAmount(values.accountsReceivable) -
        parseUsdAmount(values.businessDebtBalance);
      return [
        { label: 'Gross Revenue (USD)', value: formatUsd(revenue), tone: 'neutral' },
        {
          label: 'Net Operating Snapshot (USD)',
          value: formatUsd(operatingNet),
          tone: operatingNet >= 0 ? 'positive' : 'negative',
        },
        {
          label: 'Cash + A/R Minus Debt (USD)',
          value: formatUsd(liquidPosition),
          tone: liquidPosition >= 0 ? 'positive' : 'warning',
        },
      ];
    }

    case 'beneficiary-information': {
      const primaryPct = parseUsdAmount(values.primarySharePercent);
      const contingentPct = parseUsdAmount(values.contingentSharePercent);
      return [
        {
          label: 'Primary Allocation',
          value: `${primaryPct}%`,
          tone: primaryPct === 100 ? 'positive' : primaryPct > 0 ? 'warning' : 'neutral',
        },
        {
          label: 'Contingent Allocation',
          value: values.contingentFullName?.trim() ? `${contingentPct}%` : 'Not specified',
          tone:
            !values.contingentFullName?.trim()
              ? 'neutral'
              : contingentPct === 100
                ? 'positive'
                : 'warning',
        },
      ];
    }
  }
}

export function validateFinancialFormValues(
  template: FinancialTemplateMeta,
  values: Record<string, string>,
  language: WorksheetPdfLanguage = 'en'
): string[] {
  const isAr = language === 'ar';
  const arTpl = isAr ? FINANCIAL_TEMPLATES_AR[template.id] : undefined;
  const errors: string[] = [];

  for (const section of template.sections) {
    for (const field of section.fields) {
      const displayLabel = isAr ? arTpl?.fields[field.key]?.label || field.label : field.label;
      const raw = (values[field.key] ?? '').trim();
      if (field.required && !raw) {
        errors.push(isAr ? `الحقل «${displayLabel}» مطلوب.` : `"${field.label}" is required.`);
        continue;
      }
      if (!raw) continue;

      if (field.type === 'currency' || field.type === 'number') {
        const cleaned = normalizeLocalizedNumberText(raw).replace(/[$,\s]/g, '');
        const num = Number(cleaned);
        if (!Number.isFinite(num)) {
          errors.push(
            isAr
              ? `يجب أن يكون الحقل «${displayLabel}» مبلغًا صحيحًا بالدولار.`
              : `"${field.label}" must be a valid USD amount.`
          );
        } else if (num < 0) {
          errors.push(
            isAr
              ? `لا يمكن أن يكون الحقل «${displayLabel}» قيمة سالبة.`
              : `"${field.label}" cannot be negative.`
          );
        }
      } else if (field.type === 'percentage') {
        const cleaned = normalizeLocalizedNumberText(raw).replace(/[%\u066A\s]/g, '');
        const pct = Number(cleaned);
        if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
          errors.push(
            isAr
              ? `يجب أن تكون النسبة في «${displayLabel}» بين 0 و 100.`
              : `"${field.label}" must be a percentage between 0 and 100.`
          );
        }
      }
    }
  }

  return errors;
}
