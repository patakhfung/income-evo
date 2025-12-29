import { Injectable } from '@angular/core';

export interface TaxBreakdown {
  grossIncome: number;
  taxableIncome: number;
  incomeTax: number;
  nationalInsurance: number;
  totalDeductions: number;
  takeHomePay: number;
  effectiveTaxRate: number;
  marginalTaxRate: number;
}

export interface TaxYearRates {
  personalAllowance: number;
  basicRateLimit: number;
  higherRateLimit: number;
  personalAllowanceTaperStart: number;
  basicRate: number;
  higherRate: number;
  additionalRate: number;
  niPrimaryThreshold: number;
  niUpperEarningsLimit: number;
  niMainRate: number;
  niUpperRate: number;
}

// Historical UK Tax Rates by Fiscal Year
// Fiscal year runs April 6 to April 5 (e.g., FY2024/25 = April 6, 2024 to April 5, 2025)
const TAX_RATES_BY_YEAR: Record<string, TaxYearRates> = {
  // FY2024/25 - NI cut to 8% from April 2024
  '2024/25': {
    personalAllowance: 12570,
    basicRateLimit: 50270,
    higherRateLimit: 125140,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 12570,
    niUpperEarningsLimit: 50270,
    niMainRate: 0.08,
    niUpperRate: 0.02
  },
  // FY2023/24 - NI was 12% until Jan 2024, then 10% (we use 10% as the year-end rate)
  '2023/24': {
    personalAllowance: 12570,
    basicRateLimit: 50270,
    higherRateLimit: 125140,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 12570,
    niUpperEarningsLimit: 50270,
    niMainRate: 0.10, // Reduced from 12% in Jan 2024
    niUpperRate: 0.02
  },
  // FY2022/23 - Higher rate threshold reduced, NI at 12% (briefly 13.25% for health levy)
  '2022/23': {
    personalAllowance: 12570,
    basicRateLimit: 50270,
    higherRateLimit: 150000, // Additional rate threshold was £150k
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 12570,
    niUpperEarningsLimit: 50270,
    niMainRate: 0.12,
    niUpperRate: 0.02
  },
  // FY2021/22
  '2021/22': {
    personalAllowance: 12570,
    basicRateLimit: 50270,
    higherRateLimit: 150000,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 9568,
    niUpperEarningsLimit: 50270,
    niMainRate: 0.12,
    niUpperRate: 0.02
  },
  // FY2020/21
  '2020/21': {
    personalAllowance: 12500,
    basicRateLimit: 50000,
    higherRateLimit: 150000,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 9500,
    niUpperEarningsLimit: 50000,
    niMainRate: 0.12,
    niUpperRate: 0.02
  },
  // FY2019/20
  '2019/20': {
    personalAllowance: 12500,
    basicRateLimit: 50000,
    higherRateLimit: 150000,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 8632,
    niUpperEarningsLimit: 50000,
    niMainRate: 0.12,
    niUpperRate: 0.02
  },
  // FY2018/19
  '2018/19': {
    personalAllowance: 11850,
    basicRateLimit: 46350,
    higherRateLimit: 150000,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 8424,
    niUpperEarningsLimit: 46350,
    niMainRate: 0.12,
    niUpperRate: 0.02
  },
  // FY2017/18
  '2017/18': {
    personalAllowance: 11500,
    basicRateLimit: 45000,
    higherRateLimit: 150000,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 8164,
    niUpperEarningsLimit: 45000,
    niMainRate: 0.12,
    niUpperRate: 0.02
  },
  // FY2016/17
  '2016/17': {
    personalAllowance: 11000,
    basicRateLimit: 43000,
    higherRateLimit: 150000,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 8060,
    niUpperEarningsLimit: 43000,
    niMainRate: 0.12,
    niUpperRate: 0.02
  },
  // FY2015/16
  '2015/16': {
    personalAllowance: 10600,
    basicRateLimit: 42385,
    higherRateLimit: 150000,
    personalAllowanceTaperStart: 100000,
    basicRate: 0.20,
    higherRate: 0.40,
    additionalRate: 0.45,
    niPrimaryThreshold: 8060,
    niUpperEarningsLimit: 42385,
    niMainRate: 0.12,
    niUpperRate: 0.02
  }
};

// Default rates for years not in the list (use latest known rates)
const DEFAULT_RATES: TaxYearRates = TAX_RATES_BY_YEAR['2024/25'];

@Injectable({
  providedIn: 'root'
})
export class TaxService {

  getRatesForFiscalYear(fiscalYear: string): TaxYearRates {
    // fiscalYear format: "FY2024/25" -> extract "2024/25"
    const yearKey = fiscalYear.replace('FY', '');
    return TAX_RATES_BY_YEAR[yearKey] || DEFAULT_RATES;
  }

  calculateTax(grossAnnualIncome: number, pensionContributionPercent: number = 0, fiscalYear: string = 'FY2024/25'): TaxBreakdown {
    const rates = this.getRatesForFiscalYear(fiscalYear);

    // Pension contributions reduce taxable income (salary sacrifice)
    const pensionContribution = grossAnnualIncome * (pensionContributionPercent / 100);
    const incomeAfterPension = grossAnnualIncome - pensionContribution;

    // Calculate adjusted personal allowance (tapers above £100k)
    let personalAllowance = rates.personalAllowance;
    if (incomeAfterPension > rates.personalAllowanceTaperStart) {
      const reduction = Math.floor((incomeAfterPension - rates.personalAllowanceTaperStart) / 2);
      personalAllowance = Math.max(0, rates.personalAllowance - reduction);
    }

    // Calculate taxable income
    const taxableIncome = Math.max(0, incomeAfterPension - personalAllowance);

    // Calculate Income Tax
    const incomeTax = this.calculateIncomeTax(taxableIncome, rates);

    // Calculate National Insurance (salary sacrifice reduces NI too)
    const nationalInsurance = this.calculateNationalInsurance(incomeAfterPension, rates);

    const totalDeductions = incomeTax + nationalInsurance + pensionContribution;
    const takeHomePay = grossAnnualIncome - totalDeductions;
    const effectiveTaxRate = grossAnnualIncome > 0 ? ((incomeTax + nationalInsurance) / grossAnnualIncome) * 100 : 0;

    // Calculate marginal rate
    const marginalTaxRate = this.getMarginalRate(incomeAfterPension, personalAllowance, rates);

    return {
      grossIncome: grossAnnualIncome,
      taxableIncome,
      incomeTax,
      nationalInsurance,
      totalDeductions,
      takeHomePay,
      effectiveTaxRate,
      marginalTaxRate
    };
  }

  private calculateIncomeTax(taxableIncome: number, rates: TaxYearRates): number {
    if (taxableIncome <= 0) return 0;

    let tax = 0;
    let remaining = taxableIncome;

    // Basic rate band
    const basicRateBand = rates.basicRateLimit - rates.personalAllowance;
    const basicRateAmount = Math.min(remaining, basicRateBand);
    tax += basicRateAmount * rates.basicRate;
    remaining -= basicRateAmount;

    if (remaining <= 0) return tax;

    // Higher rate band
    const higherRateBand = rates.higherRateLimit - rates.basicRateLimit;
    const higherRateAmount = Math.min(remaining, higherRateBand);
    tax += higherRateAmount * rates.higherRate;
    remaining -= higherRateAmount;

    if (remaining <= 0) return tax;

    // Additional rate (above higher rate limit)
    tax += remaining * rates.additionalRate;

    return tax;
  }

  private calculateNationalInsurance(income: number, rates: TaxYearRates): number {
    if (income <= rates.niPrimaryThreshold) return 0;

    let ni = 0;

    // Main rate on earnings between primary threshold and UEL
    const mainRateAmount = Math.min(income, rates.niUpperEarningsLimit) - rates.niPrimaryThreshold;
    if (mainRateAmount > 0) {
      ni += mainRateAmount * rates.niMainRate;
    }

    // Upper rate on earnings above UEL
    if (income > rates.niUpperEarningsLimit) {
      ni += (income - rates.niUpperEarningsLimit) * rates.niUpperRate;
    }

    return ni;
  }

  private getMarginalRate(income: number, personalAllowance: number, rates: TaxYearRates): number {
    // In the PA taper zone (£100k-£125,140), effective marginal rate is 60%
    if (income > rates.personalAllowanceTaperStart && personalAllowance > 0) {
      return 60; // 40% + 20% effective from PA loss
    }

    if (income > rates.higherRateLimit) {
      return (rates.additionalRate * 100) + (rates.niUpperRate * 100);
    }

    if (income > rates.basicRateLimit) {
      return (rates.higherRate * 100) + (rates.niUpperRate * 100);
    }

    if (income > rates.niPrimaryThreshold) {
      return (rates.basicRate * 100) + (rates.niMainRate * 100);
    }

    return 0;
  }

  getAvailableTaxYears(): string[] {
    return Object.keys(TAX_RATES_BY_YEAR).map(k => `FY${k}`).sort().reverse();
  }
}
