import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

declare const html2pdf: any;

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  private getDateStamp(): string {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }

  private formatPercent(value: number | null): string {
    if (value === null) return '-';
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  }

  exportToCSV(data: any[], filename: string, sheetName: string = 'Data'): void {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${filename}-${this.getDateStamp()}.csv`);
  }

  exportToExcel(data: any[], filename: string, sheetName: string = 'Data'): void {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(workbook, `${filename}-${this.getDateStamp()}.xlsx`);
  }

  exportTakeHomeToCSV(takeHomeData: any[], totals: any): void {
    const data = takeHomeData.map(row => ({
      'Fiscal Year': row.fiscalYear,
      'Gross Income': row.grossIncome,
      'Pension (EE)': row.pensionContribution,
      'Income Tax': row.incomeTax,
      'National Insurance': row.nationalInsurance,
      'Take-Home (Annual)': row.takeHomePay,
      'Normal Monthly': row.normalMonthly,
      'Bonus Monthly': row.bonusMonthly,
      'Avg Monthly': row.avgMonthly,
      'Effective Tax Rate %': row.effectiveTaxRate.toFixed(1),
      'YoY Change %': row.takeHomeChangePercent !== null ? row.takeHomeChangePercent.toFixed(1) : ''
    }));

    // Add totals row
    data.push({
      'Fiscal Year': 'LIFETIME TOTALS',
      'Gross Income': '',
      'Pension (EE)': totals.totalPension,
      'Income Tax': '',
      'National Insurance': '',
      'Take-Home (Annual)': totals.totalTakeHome,
      'Normal Monthly': '',
      'Bonus Monthly': '',
      'Avg Monthly': '',
      'Effective Tax Rate %': '',
      'YoY Change %': ''
    });

    // Add tax+NI total in separate row
    data.push({
      'Fiscal Year': 'Total Tax + NI Paid',
      'Gross Income': totals.totalTaxAndNI,
      'Pension (EE)': '',
      'Income Tax': '',
      'National Insurance': '',
      'Take-Home (Annual)': '',
      'Normal Monthly': '',
      'Bonus Monthly': '',
      'Avg Monthly': '',
      'Effective Tax Rate %': '',
      'YoY Change %': ''
    });

    this.exportToCSV(data, 'income-evo-takehome', 'Take-Home Summary');
  }

  exportFiscalYearToCSV(fiscalYearData: any[]): void {
    const data = fiscalYearData.map(row => ({
      'Fiscal Year': row.fiscalYear,
      'Avg Base Salary': row.avgBase,
      'Avg Employer Pension %': row.avgEmployerPensionPercent.toFixed(1),
      'Total Bonus': row.totalBonus,
      'Avg Total Compensation': row.avgTotalCompensation,
      'Base Change %': row.baseChangePercent !== null ? row.baseChangePercent.toFixed(1) : '',
      'Bonus Change %': row.bonusChangePercent !== null ? row.bonusChangePercent.toFixed(1) : '',
      'TC Change %': row.tcChangePercent !== null ? row.tcChangePercent.toFixed(1) : ''
    }));

    this.exportToCSV(data, 'income-evo-compensation', 'Compensation Summary');
  }

  exportIncomeRecordsToCSV(records: any[]): void {
    const data = records.map(r => ({
      'Period From': r.periodFrom,
      'Period To': r.periodTo,
      'Base Salary': r.base,
      'Employee Pension %': r.employeePensionPercent,
      'Employer Pension %': r.employerPensionPercent,
      'Bonus': r.bonus,
      'Benefit in Kind': r.benefitInKind,
      'Total Compensation': r.totalCompensation,
      'Base Change': r.baseChange ?? '',
      'Base Change %': r.baseChangePercent !== null ? r.baseChangePercent.toFixed(1) : '',
      'TC Change': r.tcChange ?? '',
      'TC Change %': r.tcChangePercent !== null ? r.tcChangePercent.toFixed(1) : ''
    }));

    this.exportToCSV(data, 'income-evo-records', 'Income Records');
  }

  async exportToPDF(element: HTMLElement, filename: string): Promise<void> {
    // Dynamically load html2pdf if not loaded
    if (typeof html2pdf === 'undefined') {
      await this.loadHtml2Pdf();
    }

    const opt = {
      margin: [10, 10, 10, 10],
      filename: `${filename}-${this.getDateStamp()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        letterRendering: true
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'landscape'
      },
      pagebreak: { mode: 'avoid-all' }
    };

    html2pdf().set(opt).from(element).save();
  }

  private loadHtml2Pdf(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof html2pdf !== 'undefined') {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load html2pdf'));
      document.head.appendChild(script);
    });
  }

  async exportTakeHomeToPDF(element: HTMLElement): Promise<void> {
    await this.exportToPDF(element, 'income-evo-takehome');
  }

  async exportFiscalYearToPDF(element: HTMLElement): Promise<void> {
    await this.exportToPDF(element, 'income-evo-compensation');
  }

  async exportIncomeRecordsToPDF(element: HTMLElement): Promise<void> {
    await this.exportToPDF(element, 'income-evo-records');
  }
}
