import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { IncomeService } from '../../services/income.service';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface FYChartData {
  fiscalYear: string;
  avgBase: number;
  employerPensionContribution: number;
  totalBonus: number;
  avgTC: number;
}

@Component({
  selector: 'app-fiscal-year-charts',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, BaseChartDirective],
  template: `
    <div class="charts-container">
      <mat-card class="chart-card">
        <mat-card-header>
          <mat-card-title>Total Compensation Trend</mat-card-title>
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
          <mat-card-title>Compensation Breakdown</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          @if (hasData()) {
            <div class="chart-wrapper">
              <canvas baseChart
                [data]="barChartData()"
                [options]="barChartOptions"
                [type]="'bar'">
              </canvas>
            </div>
          } @else {
            <div class="empty-state">
              <mat-icon>bar_chart</mat-icon>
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
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--border-color);

        mat-card-title {
          margin: 0;
          font-size: 1rem;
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
export class FiscalYearChartsComponent {
  private incomeService = inject(IncomeService);

  private fyData = computed(() => {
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

    const result: FYChartData[] = [];
    const sortedFYs = Array.from(fyMap.keys()).sort();

    for (const fy of sortedFYs) {
      const data = fyMap.get(fy)!;
      const avgBase = data.bases.reduce((a, b) => a + b, 0) / data.bases.length;
      const avgEmployerPension = data.employerPensions.reduce((a, b) => a + b, 0) / data.employerPensions.length;
      const employerPensionContribution = avgBase * (avgEmployerPension / 100);
      const totalBonus = data.bonuses.reduce((a, b) => a + b, 0);
      const avgTC = data.tcs.reduce((a, b) => a + b, 0) / data.tcs.length;

      result.push({
        fiscalYear: fy,
        avgBase,
        employerPensionContribution,
        totalBonus,
        avgTC
      });
    }

    return result;
  });

  hasData = computed(() => this.fyData().length > 0);

  lineChartData = computed<ChartData<'line'>>(() => {
    const data = this.fyData();
    return {
      labels: data.map(d => d.fiscalYear),
      datasets: [
        {
          label: 'Total Compensation',
          data: data.map(d => d.avgTC),
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          fill: true,
          tension: 0.3,
          pointBackgroundColor: '#667eea',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7
        }
      ]
    };
  });

  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed.y ?? 0;
            return `TC: £${value.toLocaleString('en-GB', { maximumFractionDigits: 0 })}`;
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
    const data = this.fyData();
    return {
      labels: data.map(d => d.fiscalYear),
      datasets: [
        {
          label: 'Base Salary',
          data: data.map(d => d.avgBase),
          backgroundColor: '#667eea',
          borderRadius: 4
        },
        {
          label: 'Employer Pension',
          data: data.map(d => d.employerPensionContribution),
          backgroundColor: '#764ba2',
          borderRadius: 4
        },
        {
          label: 'Bonus',
          data: data.map(d => d.totalBonus),
          backgroundColor: '#f59e0b',
          borderRadius: 4
        }
      ]
    };
  });

  barChartOptions: ChartConfiguration<'bar'>['options'] = {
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

  private getFiscalYear(date: Date): string {
    const month = date.getMonth();
    const year = date.getFullYear();

    if (month >= 3) {
      return `FY${year}/${(year + 1).toString().slice(-2)}`;
    } else {
      return `FY${year - 1}/${year.toString().slice(-2)}`;
    }
  }
}
