'use strict';

// Annual review is a maintenance checkpoint, not a statutory sunset.
const LAW_META = Object.freeze({
  region: 'TH',
  taxYear: 2026,
  effectiveFrom: '2026-01-01',
  reviewDue: '2026-12-31',
  authority: "SSO Thailand · §33",
  officialUrl: 'https://songkhla.prd.go.th/th/content/category/detail/id/33/iid/477946'
});

// Anchor the native step grid at the entered value, including off-grid amounts.
function sliderBounds(value) {
  const step = 1000;
  const min = Number((value % step).toFixed(8));
  const max = Math.min(2000000, Math.max(200000, Math.ceil(value / 200000) * 200000));
  return { min, max };
}

function needsLawReview(now = new Date()) {
  // Both jurisdictions use UTC+7, including at the year boundary.
  return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10) > LAW_META.reviewDue;
}

// Thailand monthly payroll constants (2025-2026 statutory baseline).
const TH_PAYROLL_CONSTANTS = Object.freeze({
  SSO_RATE: 0.05,
  SSO_MIN_WAGE: 1650,
  SSO_CAP_STANDARD: 15000,
  SSO_CAP_PROPOSED: 17500,
  EXPENSE_RATE: 0.5,
  EXPENSE_CAP: 100000,
  PERSONAL_ALLOWANCE: 60000,
  PVD_MAX_RATE: 0.15,
  PVD_ANNUAL_CAP: 500000,
  PVD_EXEMPT_THRESHOLD: 10000,
  BRACKETS: Object.freeze([
    Object.freeze({ min: 0, max: 150000, rate: 0 }),
    Object.freeze({ min: 150000, max: 300000, rate: 0.05 }),
    Object.freeze({ min: 300000, max: 500000, rate: 0.10 }),
    Object.freeze({ min: 500000, max: 750000, rate: 0.15 }),
    Object.freeze({ min: 750000, max: 1000000, rate: 0.20 }),
    Object.freeze({ min: 1000000, max: 2000000, rate: 0.25 }),
    Object.freeze({ min: 2000000, max: 5000000, rate: 0.30 }),
    Object.freeze({ min: 5000000, max: Infinity, rate: 0.35 })
  ])
});

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
}

function computeAnnualTax(netTaxable) {
  const taxable = Math.max(0, Number(netTaxable) || 0);
  let annualTax = 0;
  let marginalRate = 0;
  let bracketIndex = 0;
  let headroomToNextBracket = Infinity;

  const bracketDetails = TH_PAYROLL_CONSTANTS.BRACKETS.map((b, idx) => {
    const span = taxable > b.min ? Math.min(taxable, b.max) - b.min : 0;
    const tax = span * b.rate;
    annualTax += tax;
    if (taxable >= b.min && (taxable <= b.max || b.max === Infinity)) {
      if (taxable > b.min || idx === 0) {
        marginalRate = b.rate;
        bracketIndex = idx;
        headroomToNextBracket = b.max === Infinity ? Infinity : Math.max(0, b.max - taxable);
      }
    }
    return {
      min: b.min,
      max: b.max,
      rate: b.rate,
      taxableInBracket: round2(span),
      taxInBracket: round2(tax)
    };
  });

  if (taxable > 5000000) {
    marginalRate = 0.35;
    bracketIndex = 7;
    headroomToNextBracket = Infinity;
  }

  return {
    annualTax: round2(annualTax),
    marginalRate,
    bracketIndex,
    headroomToNextBracket: headroomToNextBracket === Infinity ? Infinity : round2(headroomToNextBracket),
    bracketDetails
  };
}

function calculatePayroll(input = {}) {
  const grossMonthly = clamp(Number(input.grossMonthly) || 0, 0, 10000000);
  const pvdRate = clamp(Number(input.pvdRate) || 0, 0, 15);
  const ssoRule = input.ssoRule === 'proposed17500' ? 'proposed17500' : 'standard15000';
  const extraAllowances = clamp(Number(input.extraAllowances) || 0, 0, 5000000);
  const annualBonus = clamp(Number(input.annualBonus) || 0, 0, 50000000);

  const ssoCap = ssoRule === 'proposed17500'
    ? TH_PAYROLL_CONSTANTS.SSO_CAP_PROPOSED
    : TH_PAYROLL_CONSTANTS.SSO_CAP_STANDARD;

  // Section 33 SSO: 5% on wage base clamped to [1,650, ssoCap] when employed (gross > 0)
  const ssoWageBase = grossMonthly > 0
    ? Math.min(Math.max(grossMonthly, TH_PAYROLL_CONSTANTS.SSO_MIN_WAGE), ssoCap)
    : 0;
  const ssoMonthly = round2(ssoWageBase * TH_PAYROLL_CONSTANTS.SSO_RATE);
  const pvdMonthly = round2(grossMonthly * (pvdRate / 100));

  const annualGross = round2(grossMonthly * 12 + annualBonus);
  const expenseDeduction = round2(Math.min(annualGross * TH_PAYROLL_CONSTANTS.EXPENSE_RATE, TH_PAYROLL_CONSTANTS.EXPENSE_CAP));
  const personalAllowance = annualGross > 0 ? TH_PAYROLL_CONSTANTS.PERSONAL_ALLOWANCE : 0;
  const annualSso = round2(ssoMonthly * 12);
  const annualPvdRaw = round2(pvdMonthly * 12);
  const pvdDeductible = round2(Math.min(
    annualPvdRaw,
    annualGross * TH_PAYROLL_CONSTANTS.PVD_MAX_RATE,
    TH_PAYROLL_CONSTANTS.PVD_ANNUAL_CAP
  ));
  const pvdExemptPortion = round2(Math.min(pvdDeductible, TH_PAYROLL_CONSTANTS.PVD_EXEMPT_THRESHOLD));
  const pvdAllowancePortion = round2(Math.max(0, pvdDeductible - TH_PAYROLL_CONSTANTS.PVD_EXEMPT_THRESHOLD));

  const totalDeductions = round2(
    expenseDeduction + personalAllowance + annualSso + pvdDeductible + extraAllowances
  );
  const netTaxable = round2(Math.max(0, annualGross - totalDeductions));

  const taxInfo = computeAnnualTax(netTaxable);
  const pnd1Monthly = grossMonthly > 0 ? round2(taxInfo.annualTax / 12) : 0;

  const totalMonthlyDeduction = round2(ssoMonthly + pvdMonthly + pnd1Monthly);
  const netMonthly = round2(Math.max(0, grossMonthly - totalMonthlyDeduction));
  const annualNet = round2(Math.max(0, annualGross - annualSso - annualPvdRaw - taxInfo.annualTax));

  const denom = grossMonthly > 0 ? grossMonthly : 1;
  const netRatio = grossMonthly > 0 ? netMonthly / denom : 0;
  const ssoRatio = grossMonthly > 0 ? ssoMonthly / denom : 0;
  const pvdRatio = grossMonthly > 0 ? pvdMonthly / denom : 0;
  const taxRatio = grossMonthly > 0 ? pnd1Monthly / denom : 0;
  const effectiveTaxRate = annualGross > 0 ? taxInfo.annualTax / annualGross : 0;

  return {
    grossMonthly,
    pvdRate,
    ssoRule,
    ssoCap,
    ssoWageBase,
    extraAllowances,
    annualBonus,
    ssoMonthly,
    pvdMonthly,
    pnd1Monthly,
    totalMonthlyDeduction,
    netMonthly,
    employerSsoMonthly: ssoMonthly,
    employerPvdMonthly: pvdMonthly,
    annualGross,
    annualSso,
    annualPvdRaw,
    pvdDeductible,
    pvdExemptPortion,
    pvdAllowancePortion,
    expenseDeduction,
    personalAllowance,
    totalDeductions,
    netTaxable,
    annualTax: taxInfo.annualTax,
    annualNet,
    marginalRate: taxInfo.marginalRate,
    bracketIndex: taxInfo.bracketIndex,
    headroomToNextBracket: taxInfo.headroomToNextBracket,
    bracketDetails: taxInfo.bracketDetails,
    netRatio,
    ssoRatio,
    pvdRatio,
    taxRatio,
    effectiveTaxRate
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META, needsLawReview, sliderBounds,
    TH_PAYROLL_CONSTANTS,
    computeAnnualTax,
    calculatePayroll
  };
}
