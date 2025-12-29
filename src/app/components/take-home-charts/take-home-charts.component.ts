import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog } from '@angular/material/dialog';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ActiveElement, ChartEvent } from 'chart.js';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  PieController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { IncomeService } from '../../services/income.service';
import { TaxService } from '../../services/tax.service';
import { TaxSpendingDialogComponent, TaxSpendingDialogData } from '../tax-spending-dialog/tax-spending-dialog.component';
import { TaxType } from '../../config/government-spending.config';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  PieController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface TakeHomeChartData {
  fiscalYear: string;
  grossIncome: number;
  takeHomePay: number;
  incomeTax: number;
  nationalInsurance: number;
  pensionContribution: number;
}

type ChartType = 'bar' | 'pie';

@Component({
  selector: 'app-take-home-charts',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonToggleModule,
    MatSelectModule,
    MatFormFieldModule,
    BaseChartDirective
  ],
  template: `
    <div class="charts-container">
      <mat-card class="chart-card">
        <mat-card-header>
          <mat-card-title>Take-Home Pay Trend</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          @if (hasData()) {
            <div class="chart-wrapper">
              <canvas baseChart
                [data]="lineChartData()"
                [options]="lineChartOptions"
                [type]="'line'">
              </canvas>
            </div>
          } @else {
            <div class="empty-state">
              <mat-icon>show_chart</mat-icon>
              <p>Add income data to see charts</p>
            </div>
          }
        </mat-card-content>
      </mat-card>

      <mat-card class="chart-card">
        <mat-card-header>
          <mat-card-title>Income Breakdown</mat-card-title>
          @if (hasData()) {
            <mat-button-toggle-group [(ngModel)]="breakdownChartType" aria-label="Chart type">
              <mat-button-toggle value="bar" matTooltip="Stacked Bar Chart">
                <mat-icon>bar_chart</mat-icon>
              </mat-button-toggle>
              <mat-button-toggle value="pie" matTooltip="Pie Chart">
                <mat-icon>pie_chart</mat-icon>
              </mat-button-toggle>
            </mat-button-toggle-group>
          }
        </mat-card-header>
        <mat-card-content>
          @if (hasData()) {
            @if (breakdownChartType() === 'bar') {
              <div class="chart-wrapper">
                <canvas baseChart
                  [data]="barChartData()"
                  [options]="barChartOptions"
                  [type]="'bar'">
                </canvas>
              </div>
            } @else {
              <div class="pie-container">
                <mat-form-field appearance="outline" class="year-select">
                  <mat-label>Fiscal Year</mat-label>
                  <mat-select [(ngModel)]="selectedPieYear">
                    @for (fy of availableFiscalYears(); track fy) {
                      <mat-option [value]="fy">{{ fy }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <div class="chart-wrapper pie-wrapper">
                  <canvas baseChart
                    [data]="pieChartData()"
                    [options]="pieChartOptions"
                    [type]="'pie'">
                  </canvas>
                </div>
              </div>
            }
          } @else {
            <div class="empty-state">
              <mat-icon>donut_large</mat-icon>
              <p>Add income data to see charts</p>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .charts-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
    }

    .chart-card {
      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--border-color);

        mat-card-title {
          margin: 0;
          font-size: 1rem;
        }

        mat-button-toggle-group {
          height: 36px;

          mat-button-toggle {
            height: 36px;
          }
        }
      }

      mat-card-content {
        padding: 1.5rem;
      }
    }

    .chart-wrapper {
      position: relative;
      height: 300px;
    }

    .pie-container {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .year-select {
      width: 150px;
    }

    .pie-wrapper {
      height: 260px;
    }

    .empty-state {
      height: 300px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);

      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        opacity: 0.5;
        margin-bottom: 1rem;
      }

      p {
        margin: 0;
      }
    }

    @media (max-width: 500px) {
      .charts-container {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class TakeHomeChartsComponent {
  private incomeService = inject(IncomeService);
  private taxService = inject(TaxService);
  private dialog = inject(MatDialog);

  breakdownChartType = signal<ChartType>('bar');
  selectedPieYear = signal<string>('');

  private chartData = computed(() => {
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

    const result: TakeHomeChartData[] = [];
    const sortedFYs = Array.from(fyMap.keys()).sort();

    for (const fy of sortedFYs) {
      const data = fyMap.get(fy)!;
      const avgAnnualBase = data.weightedBase / data.totalMonths;
      const avgPensionPercent = data.weightedPensionPercent / data.totalMonths;
      const totalBonus = data.bonuses.reduce((a, b) => a + b, 0);
      const grossIncome = avgAnnualBase + totalBonus;

      const taxBreakdown = this.taxService.calculateTax(grossIncome, avgPensionPercent, fy);
      const pensionContribution = grossIncome * (avgPensionPercent / 100);

      result.push({
        fiscalYear: fy,
        grossIncome,
        takeHomePay: taxBreakdown.takeHomePay,
        incomeTax: taxBreakdown.incomeTax,
        nationalInsurance: taxBreakdown.nationalInsurance,
        pensionContribution
      });
    }

    return result;
  });

  hasData = computed(() => this.chartData().length > 0);

  availableFiscalYears = computed(() => {
    return this.chartData().map(d => d.fiscalYear).reverse();
  });

  constructor() {
    const data = this.chartData();
    if (data.length > 0 && !this.selectedPieYear()) {
      this.selectedPieYear.set(data[data.length - 1].fiscalYear);
    }
  }

  lineChartData = computed<ChartData<'line'>>(() => {
    const data = this.chartData();
    return {
      labels: data.map(d => d.fiscalYear),
      datasets: [
        {
          label: 'Take-Home Pay',
          data: data.map(d => d.takeHomePay),
          borderColor: '#16a34a',
          backgroundColor: 'rgba(22, 163, 74, 0.1)',
          fill: true,
          tension: 0.3,
          pointBackgroundColor: '#16a34a',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7
        },
        {
          label: 'Gross Income',
          data: data.map(d => d.grossIncome),
          borderColor: '#6366f1',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          fill: false,
          tension: 0.3,
          pointBackgroundColor: '#6366f1',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }
      ]
    };
  });

  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed.y ?? 0;
            return `${context.dataset.label}: £${value.toLocaleString('en-GB', { maximumFractionDigits: 0 })}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          callback: (value) => `£${Number(value).toLocaleString('en-GB', { maximumFractionDigits: 0 })}`
        }
      }
    }
  };

  barChartData = computed<ChartData<'bar'>>(() => {
    const data = this.chartData();
    return {
      labels: data.map(d => d.fiscalYear),
      datasets: [
        {
          label: 'Take-Home Pay',
          data: data.map(d => d.takeHomePay),
          backgroundColor: '#16a34a',
          borderRadius: 4
        },
        {
          label: 'Pension (EE)',
          data: data.map(d => d.pensionContribution),
          backgroundColor: '#6366f1',
          borderRadius: 4
        },
        {
          label: 'Income Tax',
          data: data.map(d => d.incomeTax),
          backgroundColor: '#dc2626',
          borderRadius: 4
        },
        {
          label: 'National Insurance',
          data: data.map(d => d.nationalInsurance),
          backgroundColor: '#ea580c',
          borderRadius: 4
        }
      ]
    };
  });

  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (event: ChartEvent, elements: ActiveElement[], chart: Chart) => {
      this.handleChartClick(event, elements, chart);
    },
    onHover: (event: ChartEvent, elements: ActiveElement[], chart: Chart) => {
      const canvas = chart.canvas;
      if (elements.length > 0) {
        const datasetLabel = chart.data.datasets[elements[0].datasetIndex].label;
        canvas.style.cursor = (datasetLabel === 'Income Tax' || datasetLabel === 'National Insurance') ? 'pointer' : 'default';
      } else {
        canvas.style.cursor = 'default';
      }
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed.y ?? 0;
            let label = `${context.dataset.label}: £${value.toLocaleString('en-GB', { maximumFractionDigits: 0 })}`;
            if (context.dataset.label === 'Income Tax' || context.dataset.label === 'National Insurance') {
              label += ' (click to see breakdown)';
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        stacked: true
      },
      y: {
        stacked: true,
        ticks: {
          callback: (value) => `£${Number(value).toLocaleString('en-GB', { maximumFractionDigits: 0 })}`
        }
      }
    }
  };

  pieChartData = computed<ChartData<'pie'>>(() => {
    const data = this.chartData();
    let selectedYear = this.selectedPieYear();

    if (!selectedYear && data.length > 0) {
      selectedYear = data[data.length - 1].fiscalYear;
      this.selectedPieYear.set(selectedYear);
    }

    const yearData = data.find(d => d.fiscalYear === selectedYear);
    if (!yearData) {
      return { labels: [], datasets: [] };
    }

    return {
      labels: ['Take-Home Pay', 'Pension (EE)', 'Income Tax', 'National Insurance'],
      datasets: [
        {
          data: [
            yearData.takeHomePay,
            yearData.pensionContribution,
            yearData.incomeTax,
            yearData.nationalInsurance
          ],
          backgroundColor: ['#16a34a', '#6366f1', '#dc2626', '#ea580c'],
          borderWidth: 2,
          borderColor: '#fff'
        }
      ]
    };
  });

  pieChartOptions: ChartConfiguration<'pie'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (event: ChartEvent, elements: ActiveElement[], chart: Chart) => {
      this.handlePieChartClick(event, elements, chart);
    },
    onHover: (event: ChartEvent, elements: ActiveElement[], chart: Chart) => {
      const canvas = chart.canvas;
      if (elements.length > 0) {
        const label = chart.data.labels?.[elements[0].index] as string;
        canvas.style.cursor = (label === 'Income Tax' || label === 'National Insurance') ? 'pointer' : 'default';
      } else {
        canvas.style.cursor = 'default';
      }
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 15
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed ?? 0;
            const total = (context.dataset.data as number[]).reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            let label = `${context.label}: £${value.toLocaleString('en-GB', { maximumFractionDigits: 0 })} (${percentage}%)`;
            if (context.label === 'Income Tax' || context.label === 'National Insurance') {
              label += ' - click to see breakdown';
            }
            return label;
          }
        }
      }
    }
  };

  private getFiscalYear(date: Date): string {
    const month = date.getMonth();
    const year = date.getFullYear();

    if (month >= 3) {
      return `FY${year}/${(year + 1).toString().slice(-2)}`;
    } else {
      return `FY${year - 1}/${year.toString().slice(-2)}`;
    }
  }

  private handleChartClick(event: ChartEvent, elements: ActiveElement[], chart: Chart): void {
    if (elements.length === 0) return;

    const element = elements[0];
    const datasetLabel = chart.data.datasets[element.datasetIndex].label;
    const fiscalYear = chart.data.labels?.[element.index] as string;
    const amount = chart.data.datasets[element.datasetIndex].data[element.index] as number;

    if (datasetLabel === 'Income Tax') {
      this.openTaxBreakdown(fiscalYear, amount, 'income_tax');
    } else if (datasetLabel === 'National Insurance') {
      this.openTaxBreakdown(fiscalYear, amount, 'national_insurance');
    }
  }

  private handlePieChartClick(event: ChartEvent, elements: ActiveElement[], chart: Chart): void {
    if (elements.length === 0) return;

    const element = elements[0];
    const label = chart.data.labels?.[element.index] as string;
    const fiscalYear = this.selectedPieYear();
    const amount = chart.data.datasets[0].data[element.index] as number;

    if (label === 'Income Tax') {
      this.openTaxBreakdown(fiscalYear, amount, 'income_tax');
    } else if (label === 'National Insurance') {
      this.openTaxBreakdown(fiscalYear, amount, 'national_insurance');
    }
  }

  private openTaxBreakdown(fiscalYear: string, amount: number, taxType: TaxType): void {
    this.dialog.open(TaxSpendingDialogComponent, {
      data: { fiscalYear, amount, taxType } as TaxSpendingDialogData,
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'tax-spending-dialog'
    });
  }
}
