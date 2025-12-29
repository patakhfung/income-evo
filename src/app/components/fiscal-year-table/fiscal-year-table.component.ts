import { Component, inject, computed, ElementRef, viewChild } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { IncomeService } from '../../services/income.service';
import { ExportService } from '../../services/export.service';

interface FiscalYearSummary {
  fiscalYear: string;
  avgBase: number;
  avgEmployerPensionPercent: number;
  totalBonus: number;
  avgTotalCompensation: number;
  baseChangePercent: number | null;
  bonusChangePercent: number | null;
  tcChangePercent: number | null;
}

@Component({
  selector: 'app-fiscal-year-table',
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
        <mat-card-title>Fiscal Year Summary</mat-card-title>
        <div class="header-actions">
          <mat-chip-set>
            <mat-chip>UK Fiscal Year: April - March</mat-chip>
          </mat-chip-set>
          @if (fiscalYearData().length > 0) {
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
        @if (fiscalYearData().length === 0) {
          <div class="empty-state">
            <p>No data to summarize</p>
          </div>
        } @else {
          <div #exportContent class="table-wrapper">
            <table mat-table [dataSource]="fiscalYearData()">
              <ng-container matColumnDef="fiscalYear">
                <th mat-header-cell *matHeaderCellDef>Fiscal Year</th>
                <td mat-cell *matCellDef="let row" class="fy-cell">{{ row.fiscalYear }}</td>
              </ng-container>

              <ng-container matColumnDef="avgBase">
                <th mat-header-cell *matHeaderCellDef class="text-right">Avg Base</th>
                <td mat-cell *matCellDef="let row" class="text-right">
                  <span class="value">{{ row.avgBase | currency:'GBP':'symbol':'1.0-0' }}</span>
                  @if (row.baseChangePercent !== null) {
                    <span class="change-badge" [class.positive]="row.baseChangePercent > 0" [class.negative]="row.baseChangePercent < 0">
                      {{ row.baseChangePercent >= 0 ? '+' : '' }}{{ row.baseChangePercent | number:'1.1-1' }}%
                    </span>
                  }
                </td>
              </ng-container>

              <ng-container matColumnDef="avgER">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Average Employer Pension %">Avg ER %</th>
                <td mat-cell *matCellDef="let row" class="text-right">{{ row.avgEmployerPensionPercent | number:'1.1-1' }}%</td>
              </ng-container>

              <ng-container matColumnDef="totalBonus">
                <th mat-header-cell *matHeaderCellDef class="text-right">Total Bonus</th>
                <td mat-cell *matCellDef="let row" class="text-right">
                  <span class="value">{{ row.totalBonus | currency:'GBP':'symbol':'1.0-0' }}</span>
                  @if (row.bonusChangePercent !== null) {
                    <span class="change-badge" [class.positive]="row.bonusChangePercent > 0" [class.negative]="row.bonusChangePercent < 0">
                      {{ row.bonusChangePercent >= 0 ? '+' : '' }}{{ row.bonusChangePercent | number:'1.0-0' }}%
                    </span>
                  }
                </td>
              </ng-container>

              <ng-container matColumnDef="avgTC">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Average Total Compensation">Avg TC</th>
                <td mat-cell *matCellDef="let row" class="text-right tc-cell">
                  <span class="value tc-value">{{ row.avgTotalCompensation | currency:'GBP':'symbol':'1.0-0' }}</span>
                  @if (row.tcChangePercent !== null) {
                    <span class="change-badge" [class.positive]="row.tcChangePercent > 0" [class.negative]="row.tcChangePercent < 0">
                      {{ row.tcChangePercent >= 0 ? '+' : '' }}{{ row.tcChangePercent | number:'1.1-1' }}%
                    </span>
                  }
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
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

    .value {
      display: block;
    }

    .tc-cell {
      font-weight: 600;
    }

    .tc-value {
      color: var(--primary-color);
    }

    tr.mat-mdc-row:hover {
      background: var(--bg-hover);
    }
  `]
})
export class FiscalYearTableComponent {
  private incomeService = inject(IncomeService);
  private exportService = inject(ExportService);

  exportContent = viewChild<ElementRef>('exportContent');

  displayedColumns = ['fiscalYear', 'avgBase', 'avgER', 'totalBonus', 'avgTC'];

  fiscalYearData = computed(() => {
    const records = this.incomeService.records();
    if (records.length === 0) return [];

    const fyMap = new Map<string, { bases: number[], employerPensions: number[], bonuses: number[], tcs: number[] }>();

    for (const record of records) {
      const fromDate = new Date(record.periodFrom);
      const toDate = new Date(record.periodTo);

      let current = new Date(fromDate);
      while (current <= toDate) {
        const fy = this.getFiscalYear(current);

        if (!fyMap.has(fy)) {
          fyMap.set(fy, { bases: [], employerPensions: [], bonuses: [], tcs: [] });
        }

        const fyData = fyMap.get(fy)!;
        fyData.bases.push(record.base);
        fyData.employerPensions.push(record.employerPensionPercent);
        fyData.tcs.push(record.totalCompensation);

        current.setMonth(current.getMonth() + 1);
      }

      const bonusFy = this.getFiscalYear(toDate);
      if (fyMap.has(bonusFy)) {
        fyMap.get(bonusFy)!.bonuses.push(record.bonus);
      }
    }

    const summaries: FiscalYearSummary[] = [];
    const sortedFYs = Array.from(fyMap.keys()).sort();

    for (let i = 0; i < sortedFYs.length; i++) {
      const fy = sortedFYs[i];
      const data = fyMap.get(fy)!;

      const avgBase = data.bases.reduce((a, b) => a + b, 0) / data.bases.length;
      const avgEmployerPension = data.employerPensions.reduce((a, b) => a + b, 0) / data.employerPensions.length;
      const totalBonus = data.bonuses.reduce((a, b) => a + b, 0);
      const avgTC = data.tcs.reduce((a, b) => a + b, 0) / data.tcs.length;

      let baseChangePercent: number | null = null;
      let bonusChangePercent: number | null = null;
      let tcChangePercent: number | null = null;

      if (i > 0) {
        const prevFy = sortedFYs[i - 1];
        const prevData = fyMap.get(prevFy)!;
        const prevAvgBase = prevData.bases.reduce((a, b) => a + b, 0) / prevData.bases.length;
        const prevTotalBonus = prevData.bonuses.reduce((a, b) => a + b, 0);
        const prevAvgTC = prevData.tcs.reduce((a, b) => a + b, 0) / prevData.tcs.length;

        baseChangePercent = prevAvgBase > 0 ? ((avgBase - prevAvgBase) / prevAvgBase) * 100 : null;
        bonusChangePercent = prevTotalBonus > 0 ? ((totalBonus - prevTotalBonus) / prevTotalBonus) * 100 : null;
        tcChangePercent = prevAvgTC > 0 ? ((avgTC - prevAvgTC) / prevAvgTC) * 100 : null;
      }

      summaries.push({
        fiscalYear: fy,
        avgBase,
        avgEmployerPensionPercent: avgEmployerPension,
        totalBonus,
        avgTotalCompensation: avgTC,
        baseChangePercent,
        bonusChangePercent,
        tcChangePercent
      });
    }

    return summaries.reverse();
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
    this.exportService.exportFiscalYearToCSV(this.fiscalYearData());
  }

  async exportPDF(): Promise<void> {
    const element = this.exportContent();
    if (element) {
      await this.exportService.exportFiscalYearToPDF(element.nativeElement);
    }
  }
}
