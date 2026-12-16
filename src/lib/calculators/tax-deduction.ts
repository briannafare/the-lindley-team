/**
 * Mortgage Interest Tax Deduction Estimator.
 *
 * Estimates the federal income tax benefit of itemizing mortgage interest
 * and property taxes. Uses tax-year 2026 brackets and standard deduction amounts
 * (IRS Rev. Proc. 2025-32). Update TAX_YEAR and the tables below each fall.
 *
 * Key rules modeled:
 * - Mortgage interest deductible on loan balances up to $750k ($375k for MFS)
 * - SALT (state & local tax) deduction capped at $40,400 ($20,200 MFS) for 2026, reduced by 30%
 *   of income over $505,000 ($252,500 MFS) but never below $10,000 ($5,000 MFS)
 * - Tax savings = deductible amount × marginal rate (only if itemizing)
 * - Savings shown assume total itemized deductions exceed the standard deduction
 *
 * This is an educational estimate. Not tax advice.
 */

export type FilingStatus =
  | "single"
  | "married_filing_jointly"
  | "married_filing_separately"
  | "head_of_household";

export const TAX_YEAR = 2026;

/** 2026 standard deduction amounts */
export const STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 16100,
  married_filing_jointly: 32200,
  married_filing_separately: 16100,
  head_of_household: 24150,
};

/** Mortgage interest deduction balance cap */
export const MORTGAGE_CAP: Record<FilingStatus, number> = {
  single: 750000,
  married_filing_jointly: 750000,
  married_filing_separately: 375000,
  head_of_household: 750000,
};

/** SALT cap for 2026 (One Big Beautiful Bill Act): base cap, income where it starts to shrink, and floor */
const SALT_RULES: Record<FilingStatus, { cap: number; threshold: number; floor: number }> = {
  single: { cap: 40400, threshold: 505000, floor: 10000 },
  married_filing_jointly: { cap: 40400, threshold: 505000, floor: 10000 },
  married_filing_separately: { cap: 20200, threshold: 252500, floor: 5000 },
  head_of_household: { cap: 40400, threshold: 505000, floor: 10000 },
};

/** The cap drops by 30% of income above the threshold, never below the floor. */
export function saltCapFor(status: FilingStatus, income: number): number {
  const r = SALT_RULES[status];
  return Math.max(r.floor, r.cap - 0.3 * Math.max(0, income - r.threshold));
}

/** 2026 federal income tax brackets: [upperBound, marginalRate] (Rev. Proc. 2025-32) */
const BRACKETS: Record<FilingStatus, [number, number][]> = {
  single: [
    [12400, 0.10], [50400, 0.12], [105700, 0.22],
    [201775, 0.24], [256225, 0.32], [640600, 0.35], [Infinity, 0.37],
  ],
  married_filing_jointly: [
    [24800, 0.10], [100800, 0.12], [211400, 0.22],
    [403550, 0.24], [512450, 0.32], [768700, 0.35], [Infinity, 0.37],
  ],
  married_filing_separately: [
    [12400, 0.10], [50400, 0.12], [105700, 0.22],
    [201775, 0.24], [256225, 0.32], [384350, 0.35], [Infinity, 0.37],
  ],
  head_of_household: [
    [17700, 0.10], [67450, 0.12], [105700, 0.22],
    [201750, 0.24], [256200, 0.32], [640600, 0.35], [Infinity, 0.37],
  ],
};

export function getMarginalRate(income: number, status: FilingStatus): number {
  for (const [max, rate] of BRACKETS[status]) {
    if (income <= max) return rate;
  }
  return 0.37;
}

export interface TaxDeductionInputs {
  filingStatus: FilingStatus;
  /** Estimated annual taxable income before itemized deductions */
  estimatedTaxableIncome: number;
  /** Current outstanding mortgage balance */
  mortgageBalance: number;
  /** Annual mortgage interest rate (percent) */
  interestRate: number;
  annualPropertyTax: number;
  /** Whether the taxpayer expects to itemize deductions */
  expectsToItemize: boolean;
}

export interface TaxDeductionOutputs {
  /** Estimated first-year annual mortgage interest (balance × rate) */
  estimatedAnnualMortgageInterest: number;
  /** Mortgage interest eligible for deduction (capped at balance limit) */
  deductibleMortgageInterest: number;
  /** Property tax eligible for deduction (capped at SALT limit) */
  deductiblePropertyTax: number;
  /** Sum of deductible interest + property tax */
  totalDeductibleFromMortgage: number;
  /** Standard deduction for the filing status (TAX_YEAR) */
  standardDeduction: number;
  /** Amount above the standard deduction (marginal itemizing benefit) */
  deductionAboveStandard: number;
  /** Marginal federal income tax rate */
  marginalTaxRate: number;
  /** marginalTaxRate as a percent, e.g. 22.0 */
  marginalTaxRatePct: number;
  /**
   * Estimated annual federal tax savings.
   * = totalDeductibleFromMortgage × marginalTaxRate when expectsToItemize.
   * Assumes total itemized deductions exceed the standard deduction.
   */
  estimatedAnnualTaxSavings: number;
  estimatedMonthlyTaxSavings: number;
  /** Effective monthly interest rate reduction from tax savings */
  effectiveMonthlyDiscount: number;
  mortgageBalanceCapped: boolean;
  propertyTaxCapped: boolean;
  mortgageCap: number;
  saltCap: number;
}

export function calculateTaxDeduction(inputs: TaxDeductionInputs): TaxDeductionOutputs {
  const mortgageCap = MORTGAGE_CAP[inputs.filingStatus];
  const saltCap = saltCapFor(inputs.filingStatus, inputs.estimatedTaxableIncome);
  const stdDeduction = STANDARD_DEDUCTION[inputs.filingStatus];

  const mortgageBalanceCapped = inputs.mortgageBalance > mortgageCap;
  const deductibleBalance = Math.min(inputs.mortgageBalance, mortgageCap);

  // Estimated first-year interest (balance × rate — conservative upper-bound estimate)
  const estimatedAnnualMortgageInterest =
    Math.round(inputs.mortgageBalance * (inputs.interestRate / 100) * 100) / 100;

  // Proportionally scale interest if balance is capped
  const deductibleMortgageInterest = mortgageBalanceCapped
    ? Math.round((deductibleBalance / inputs.mortgageBalance) * estimatedAnnualMortgageInterest * 100) / 100
    : estimatedAnnualMortgageInterest;

  const propertyTaxCapped = inputs.annualPropertyTax > saltCap;
  const deductiblePropertyTax = Math.min(inputs.annualPropertyTax, saltCap);

  const totalDeductibleFromMortgage =
    Math.round((deductibleMortgageInterest + deductiblePropertyTax) * 100) / 100;

  const deductionAboveStandard = Math.max(0, totalDeductibleFromMortgage - stdDeduction);

  const marginalTaxRate = getMarginalRate(inputs.estimatedTaxableIncome, inputs.filingStatus);
  const marginalTaxRatePct = Math.round(marginalTaxRate * 100 * 10) / 10;

  const estimatedAnnualTaxSavings = inputs.expectsToItemize
    ? Math.round(totalDeductibleFromMortgage * marginalTaxRate * 100) / 100
    : 0;

  const estimatedMonthlyTaxSavings = Math.round((estimatedAnnualTaxSavings / 12) * 100) / 100;

  // Effective monthly discount expressed as a dollar figure
  const effectiveMonthlyDiscount = estimatedMonthlyTaxSavings;

  return {
    estimatedAnnualMortgageInterest,
    deductibleMortgageInterest,
    deductiblePropertyTax,
    totalDeductibleFromMortgage,
    standardDeduction: stdDeduction,
    deductionAboveStandard,
    marginalTaxRate,
    marginalTaxRatePct,
    estimatedAnnualTaxSavings,
    estimatedMonthlyTaxSavings,
    effectiveMonthlyDiscount,
    mortgageBalanceCapped,
    propertyTaxCapped,
    mortgageCap,
    saltCap,
  };
}
