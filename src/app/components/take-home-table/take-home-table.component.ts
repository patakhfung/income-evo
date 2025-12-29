import { Component, inject, computed, ElementRef, viewChild } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { IncomeService } from '../../services/income.service';
import { TaxService } from '../../services/tax.service';
import { ExportService } from '../../services/export.service';

interface FiscalYearTakeHome {
  fiscalYear: string;
  grossIncome: number;
  pensionContribution: number;
  incomeTax: number;
  nationalInsurance: number;
  takeHomePay: number;
  normalMonthly: number;
  bonusMonthly: number;
  avgMonthly: number;
  effectiveTaxRate: number;
  takeHomeChangePercent: number | null;
}

@Component({
  selector: 'app-take-home-table',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    DecimalPipe,
    MatTableModule,
    MatCardModule,
    MatChipsModule,
    MatTooltipModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <mat-card class="table-card">
      <mat-card-header>
        <mat-card-title>Take-Home Pay Summary</mat-card-title>
        <div class="header-actions">
          <mat-chip-set>
            <mat-chip highlighted>Historical UK tax rates by year</mat-chip>
          </mat-chip-set>
          @if (takeHomeData().length > 0) {
            <button mat-icon-button matTooltip="Export as CSV" (click)="exportCSV()">
              <mat-icon>table_view</mat-icon>
            </button>
            <button mat-icon-button matTooltip="Export as PDF" (click)="exportPDF()">
              <mat-icon>picture_as_pdf</mat-icon>
            </button>
          }
        </div>
      </mat-card-header>

      <mat-card-content>
        @if (takeHomeData().length === 0) {
          <div class="empty-state">
            <p>No data to calculate</p>
          </div>
        } @else {
          <div #exportContent class="export-content">
          <div class="totals-section">
            <h4>Lifetime Totals</h4>
            <div class="totals-grid">
              <div class="total-card">
                <span class="total-label">Total Tax + NI Paid</span>
                <span class="total-value tax-total">{{ totals().totalTaxAndNI | currency:'GBP':'symbol':'1.0-0' }}</span>
              </div>
              <div class="total-card">
                <span class="total-label">Total Take-Home</span>
                <span class="total-value take-home-total">{{ totals().totalTakeHome | currency:'GBP':'symbol':'1.0-0' }}</span>
              </div>
              <div class="total-card">
                <span class="total-label">Total Bonuses (Gross)</span>
                <span class="total-value bonus-total">{{ totals().totalBonus | currency:'GBP':'symbol':'1.0-0' }}</span>
              </div>
              <div class="total-card">
                <span class="total-label">Total Pension (EE)</span>
                <span class="total-value pension-total">{{ totals().totalPension | currency:'GBP':'symbol':'1.0-0' }}</span>
              </div>
            </div>
          </div>

          <div class="table-wrapper">
            <table mat-table [dataSource]="takeHomeData()">
              <ng-container matColumnDef="fiscalYear">
                <th mat-header-cell *matHeaderCellDef>Fiscal Year</th>
                <td mat-cell *matCellDef="let row" class="fy-cell">{{ row.fiscalYear }}</td>
              </ng-container>

              <ng-container matColumnDef="grossIncome">
                <th mat-header-cell *matHeaderCellDef class="text-right">Gross Income</th>
                <td mat-cell *matCellDef="let row" class="text-right">{{ row.grossIncome | currency:'GBP':'symbol':'1.0-0' }}</td>
              </ng-container>

              <ng-container matColumnDef="pension">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Employee pension contribution">Pension (EE)</th>
                <td mat-cell *matCellDef="let row" class="text-right pension">-{{ row.pensionContribution | currency:'GBP':'symbol':'1.0-0' }}</td>
              </ng-container>

              <ng-container matColumnDef="incomeTax">
                <th mat-header-cell *matHeaderCellDef class="text-right">Income Tax</th>
                <td mat-cell *matCellDef="let row" class="text-right tax">-{{ row.incomeTax | currency:'GBP':'symbol':'1.0-0' }}</td>
              </ng-container>

              <ng-container matColumnDef="ni">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="National Insurance">NI</th>
                <td mat-cell *matCellDef="let row" class="text-right ni">-{{ row.nationalInsurance | currency:'GBP':'symbol':'1.0-0' }}</td>
              </ng-container>

              <ng-container matColumnDef="takeHome">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Annual take-home pay">Take-Home</th>
                <td mat-cell *matCellDef="let row" class="text-right take-home-cell">
                  <span class="take-home-value">{{ row.takeHomePay | currency:'GBP':'symbol':'1.0-0' }}</span>
                  @if (row.takeHomeChangePercent !== null) {
                    <span class="change-badge" [class.positive]="row.takeHomeChangePercent > 0" [class.negative]="row.takeHomeChangePercent < 0">
                      {{ row.takeHomeChangePercent >= 0 ? '+' : '' }}{{ row.takeHomeChangePercent | number:'1.1-1' }}%
                    </span>
                  }
                </td>
              </ng-container>

              <ng-container matColumnDef="normalMonthly">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Normal monthly take-home (excluding bonus)">Normal Mo.</th>
                <td mat-cell *matCellDef="let row" class="text-right monthly-cell">
                  {{ row.normalMonthly | currency:'GBP':'symbol':'1.0-0' }}
                </td>
              </ng-container>

              <ng-container matColumnDef="bonusMonthly">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Bonus month take-home (normal + after-tax bonus)">Bonus Mo.</th>
                <td mat-cell *matCellDef="let row" class="text-right bonus-month-cell">
                  {{ row.bonusMonthly | currency:'GBP':'symbol':'1.0-0' }}
                </td>
              </ng-container>

              <ng-container matColumnDef="avgMonthly">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Average monthly take-home (annual / 12)">Avg Mo.</th>
                <td mat-cell *matCellDef="let row" class="text-right avg-monthly-cell">
                  {{ row.avgMonthly | currency:'GBP':'symbol':'1.0-0' }}
                </td>
              </ng-container>

              <ng-container matColumnDef="effRate">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="(Income Tax + NI) / Gross Income">Eff. Rate</th>
                <td mat-cell *matCellDef="let row" class="text-right eff-rate">{{ row.effectiveTaxRate | number:'1.1-1' }}%</td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>

          <div class="table-footer">
            <span class="hint">Normal Mo. = Monthly without bonus | Bonus Mo. = Normal + after-tax bonus | Avg Mo. = Annual / 12</span>
          </div>
          </div>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .table-card {
      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--border-color);

        mat-card-title {
          margin: 0;
          font-size: 1.125rem;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
      }

      mat-card-content {
        padding: 0;
      }
    }

    .empty-state {
      padding: 3rem 2rem;
      text-align: center;
      color: var(--text-muted);

      p {
        margin: 0;
      }
    }

    .table-wrapper {
      overflow-x: auto;
    }

    table {
      width: 100%;
    }

    .text-right {
      text-align: right !important;
    }

    .fy-cell {
      font-weight: 600;
      color: var(--text-primary);
    }

    .pension {
      color: #6366f1;
    }

    .tax {
      color: #dc2626;
    }

    .ni {
      color: #ea580c;
    }

    .take-home-cell {
      font-weight: 600;
    }

    .take-home-value {
      display: block;
      color: #16a34a;
    }

    .eff-rate {
      color: var(--text-muted);
      font-weight: 500;
    }

    .monthly-cell {
      font-weight: 500;
      color: #16a34a;
    }

    .bonus-month-cell {
      font-weight: 600;
      color: #f59e0b;
    }

    .avg-monthly-cell {
      font-weight: 500;
      color: var(--text-secondary);
    }

    .table-footer {
      padding: 0.75rem 1.5rem;
      border-top: 1px solid var(--border-color);
      background: var(--bg-secondary);

      .hint {
        font-size: 0.7rem;
        color: var(--text-muted);
      }
    }

    tr.mat-mdc-row:hover {
      background: var(--bg-hover);
    }

    .totals-section {
      padding: 1.5rem;
      border-bottom: 1px solid var(--border-color);
      background: var(--bg-secondary);

      h4 {
        margin: 0 0 1rem 0;
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text-secondary);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
    }

    .totals-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
    }

    .total-card {
      display: flex;
      flex-direction: column;
      padding: 1rem;
      background: var(--bg-card);
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      border: 1px solid var(--border-color);
      transition: background-color 0.3s ease, border-color 0.3s ease;
    }

    .total-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-bottom: 0.5rem;
    }

    .total-value {
      font-size: 1.25rem;
      font-weight: 700;
    }

    .tax-total {
      color: var(--danger-color);
    }

    .take-home-total {
      color: var(--success-color);
    }

    .bonus-total {
      color: var(--warning-color);
    }

    .pension-total {
      color: var(--primary-color);
    }
  `]
})
export class TakeHomeTableComponent {
  private incomeService = inject(IncomeService);
  private taxService = inject(TaxService);
  private exportService = inject(ExportService);

  exportContent = viewChild<ElementRef>('exportContent');

  displayedColumns = ['fiscalYear', 'grossIncome', 'pension', 'incomeTax', 'ni', 'takeHome', 'normalMonthly', 'bonusMonthly', 'avgMonthly', 'effRate'];

  takeHomeData = computed(() => {
    const records = this.incomeService.records();
    if (records.length === 0) return [];

    const fyMap = new Map<string, {
      totalMonths: number;
      weightedBase: number;
      weightedPensionPercent: number;
      bonuses: number[];
    }>();

    for (const record of records) {
      const fromDate = new Date(record.periodFrom);
      const toDate = new Date(record.periodTo);

      let current = new Date(fromDate);
      while (current <= toDate) {
        const fy = this.getFiscalYear(current);

        if (!fyMap.has(fy)) {
          fyMap.set(fy, { totalMonths: 0, weightedBase: 0, weightedPensionPercent: 0, bonuses: [] });
        }

        const fyData = fyMap.get(fy)!;
        fyData.totalMonths++;
        fyData.weightedBase += record.base;
        fyData.weightedPensionPercent += record.employeePensionPercent;

        current.setMonth(current.getMonth() + 1);
      }

      const bonusFy = this.getFiscalYear(toDate);
      if (fyMap.has(bonusFy)) {
        fyMap.get(bonusFy)!.bonuses.push(record.bonus);
      }
    }

    const summaries: FiscalYearTakeHome[] = [];
    const sortedFYs = Array.from(fyMap.keys()).sort();

    for (let i = 0; i < sortedFYs.length; i++) {
      const fy = sortedFYs[i];
      const data = fyMap.get(fy)!;

      const avgAnnualBase = data.weightedBase / data.totalMonths;
      const avgPensionPercent = data.weightedPensionPercent / data.totalMonths;
      const totalBonus = data.bonuses.reduce((a, b) => a + b, 0);

      const grossIncome = avgAnnualBase + totalBonus;

      // Calculate tax on full income (base + bonus)
      const taxBreakdown = this.taxService.calculateTax(grossIncome, avgPensionPercent, fy);

      // Calculate tax on base salary only (without bonus) for normal monthly
      const baseTaxBreakdown = this.taxService.calculateTax(avgAnnualBase, avgPensionPercent, fy);
      const normalMonthly = baseTaxBreakdown.takeHomePay / 12;

      // Calculate after-tax bonus amount
      // Bonus is taxed at marginal rate - difference between full tax and base-only tax
      const bonusTaxDifference = taxBreakdown.incomeTax + taxBreakdown.nationalInsurance -
                                  baseTaxBreakdown.incomeTax - baseTaxBreakdown.nationalInsurance;
      const bonusPensionDeduction = totalBonus * (avgPensionPercent / 100);
      const afterTaxBonus = totalBonus - bonusTaxDifference - bonusPensionDeduction;

      // Bonus month = normal monthly + after-tax bonus
      const bonusMonthly = normalMonthly + afterTaxBonus;

      // Average monthly = annual take-home / 12
      const avgMonthly = taxBreakdown.takeHomePay / 12;

      let takeHomeChangePercent: number | null = null;
      if (i > 0) {
        const prevFy = sortedFYs[i - 1];
        const prevData = fyMap.get(prevFy)!;
        const prevAvgBase = prevData.weightedBase / prevData.totalMonths;
        const prevPensionPercent = prevData.weightedPensionPercent / prevData.totalMonths;
        const prevBonus = prevData.bonuses.reduce((a, b) => a + b, 0);
        const prevGross = prevAvgBase + prevBonus;
        const prevTax = this.taxService.calculateTax(prevGross, prevPensionPercent, prevFy);

        if (prevTax.takeHomePay > 0) {
          takeHomeChangePercent = ((taxBreakdown.takeHomePay - prevTax.takeHomePay) / prevTax.takeHomePay) * 100;
        }
      }

      const pensionContribution = grossIncome * (avgPensionPercent / 100);

      summaries.push({
        fiscalYear: fy,
        grossIncome,
        pensionContribution,
        incomeTax: taxBreakdown.incomeTax,
        nationalInsurance: taxBreakdown.nationalInsurance,
        takeHomePay: taxBreakdown.takeHomePay,
        normalMonthly,
        bonusMonthly,
        avgMonthly,
        effectiveTaxRate: taxBreakdown.effectiveTaxRate,
        takeHomeChangePercent
      });
    }

    return summaries.reverse();
  });

  totals = computed(() => {
    const data = this.takeHomeData();
    const records = this.incomeService.records();

    // Calculate total gross bonus from records
    const totalBonus = records.reduce((sum, r) => sum + r.bonus, 0);

    return {
      totalTaxAndNI: data.reduce((sum, row) => sum + row.incomeTax + row.nationalInsurance, 0),
      totalTakeHome: data.reduce((sum, row) => sum + row.takeHomePay, 0),
      totalBonus,
      totalPension: data.reduce((sum, row) => sum + row.pensionContribution, 0)
    };
  });

  private getFiscalYear(date: Date): string {
    const month = date.getMonth();
    const year = date.getFullYear();

    if (month >= 3) {
      return `FY${year}/${(year + 1).toString().slice(-2)}`;
    } else {
      return `FY${year - 1}/${year.toString().slice(-2)}`;
    }
  }

  exportCSV(): void {
    this.exportService.exportTakeHomeToCSV(this.takeHomeData(), this.totals());
  }

  async exportPDF(): Promise<void> {
    const element = this.exportContent();
    if (element) {
      await this.exportService.exportTakeHomeToPDF(element.nativeElement);
    }
  }
}
