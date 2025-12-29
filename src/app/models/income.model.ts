export interface IncomeRecord {
  id: string;
  periodFrom: string;
  periodTo: string;
  base: number;
  employeePensionPercent: number;
  employerPensionPercent: number;
  bonus: number;
  benefitInKind: number;
  // Calculated fields
  employeePensionAmount: number;
  employerPensionAmount: number;
  totalCompensation: number; // base + employer pension + bonus + BIK
  // Changes since last period
  baseChange: number | null;
  baseChangePercent: number | null;
  bonusChange: number | null;
  bonusChangePercent: number | null;
  tcChange: number | null;
  tcChangePercent: number | null;
  createdAt: Date;
}

export interface IncomeFormData {
  periodFrom: string;
  periodTo: string;
  base: number;
  employeePensionPercent: number;
  employerPensionPercent: number;
  bonus: number;
  benefitInKind: number;
}
