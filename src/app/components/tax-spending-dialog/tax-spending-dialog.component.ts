import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';
import {
  getSpendingForFiscalYear,
  getNISpendingForFiscalYear,
  SpendingCategory,
  SpendingSubCategory,
  SpendingLookupResult,
  TaxType
} from '../../config/government-spending.config';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

export interface TaxSpendingDialogData {
  fiscalYear: string;
  amount: number;
  taxType: TaxType;
}

interface SpendingBreakdownItem extends SpendingCategory {
  amount: number;
}

@Component({
  selector: 'app-tax-spending-dialog',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    BaseChartDirective
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        @if (currentLevel() === 'subcategory') {
          <button mat-icon-button (click)="goBack()" class="back-btn" aria-label="Go back">
            <mat-icon>arrow_back</mat-icon>
          </button>
        }
        <div class="header-title">
          <mat-icon class="header-icon">{{ currentLevel() === 'root' ? headerIcon() : selectedCategory()?.icon }}</mat-icon>
          <h2>{{ currentLevel() === 'root' ? headerTitle() : selectedCategory()?.label + ' Breakdown' }}</h2>
        </div>
        <span class="fiscal-year-badge">{{ data.fiscalYear }}</span>
        <button mat-icon-button mat-dialog-close class="close-btn" aria-label="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="summary-section">
          <div class="total-tax" [class.ni-style]="data.taxType === 'national_insurance'">
            <span class="label">{{ taxLabel() }}</span>
            <span class="amount">{{ data.amount | currency:'GBP':'symbol':'1.0-0' }}</span>
          </div>
        </div>

        <div class="chart-section">
          <div class="chart-wrapper">
            <canvas baseChart
              [data]="chartData()"
              [options]="chartOptions"
              [type]="'doughnut'">
            </canvas>
          </div>
        </div>

        <div class="breakdown-list">
          @for (item of displayData(); track item.id) {
            <div class="breakdown-item"
                 [class.clickable]="hasSubCategories(item)"
                 [matTooltip]="item.description"
                 (click)="hasSubCategories(item) && drillDown(item)">
              <div class="item-left">
                <div class="color-dot" [style.backgroundColor]="item.color"></div>
                <mat-icon class="category-icon" [style.color]="item.color">{{ item.icon }}</mat-icon>
                <span class="category-label">{{ item.label }}</span>
              </div>
              <div class="item-right">
                <span class="amount">{{ item.amount | currency:'GBP':'symbol':'1.0-0' }}</span>
                <span class="percentage">({{ item.percentage }}%)</span>
                @if (hasSubCategories(item)) {
                  <mat-icon class="drill-icon">chevron_right</mat-icon>
                }
              </div>
            </div>
          }
        </div>

        <div class="source-note">
          <mat-icon>info_outline</mat-icon>
          <span>{{ spendingLookup().spending.source }}</span>
        </div>

        @if (!spendingLookup().isExactMatch) {
          <div class="fallback-note">
            <mat-icon>warning</mat-icon>
            <span>No exact data for {{ spendingLookup().requestedYear }}. Using {{ spendingLookup().actualYear }} data (nearest available).</span>
          </div>
        }
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Close</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      width: 100%;
      max-width: 600px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
      background: var(--bg-secondary);
    }

    .header-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex: 1;

      h2 {
        margin: 0;
        font-size: 1.1rem;
        font-weight: 600;
        color: var(--text-primary);
      }

      .header-icon {
        color: var(--primary-color);
      }
    }

    .fiscal-year-badge {
      padding: 0.25rem 0.75rem;
      background: var(--primary-color);
      color: white;
      border-radius: 1rem;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .close-btn {
      margin-left: auto;
    }

    mat-dialog-content {
      padding: 1.5rem !important;
      max-height: 70vh;
    }

    .summary-section {
      margin-bottom: 1.5rem;
    }

    .total-tax {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: linear-gradient(135deg, #dc262620 0%, #dc262610 100%);
      border-radius: 0.5rem;
      border-left: 4px solid #dc2626;

      .label {
        font-size: 0.875rem;
        color: var(--text-secondary);
        font-weight: 500;
      }

      .amount {
        font-size: 1.5rem;
        font-weight: 700;
        color: #dc2626;
      }

      &.ni-style {
        background: linear-gradient(135deg, #ea580c20 0%, #ea580c10 100%);
        border-left-color: #ea580c;

        .amount {
          color: #ea580c;
        }
      }
    }

    .chart-section {
      margin-bottom: 1.5rem;
    }

    .chart-wrapper {
      position: relative;
      height: 220px;
      display: flex;
      justify-content: center;
    }

    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-height: 300px;
      overflow-y: auto;
      padding-right: 0.5rem;
    }

    .back-btn {
      margin-right: 0.25rem;
    }

    .breakdown-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem 0.75rem;
      background: var(--bg-secondary);
      border-radius: 0.375rem;
      transition: background-color 0.15s ease;
      cursor: default;

      &:hover {
        background: var(--bg-tertiary, var(--border-color));
      }

      &.clickable {
        cursor: pointer;

        &:hover {
          background: var(--primary-color);
          background: linear-gradient(135deg, var(--primary-color)15 0%, var(--primary-color)08 100%);

          .drill-icon {
            transform: translateX(2px);
          }
        }
      }
    }

    .drill-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: var(--text-muted);
      transition: transform 0.15s ease;
      margin-left: 0.25rem;
    }

    .item-left {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .color-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .category-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .category-label {
      font-size: 0.875rem;
      color: var(--text-primary);
      font-weight: 500;
    }

    .item-right {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .item-right .amount {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .percentage {
      font-size: 0.75rem;
      color: var(--text-muted);
      min-width: 45px;
      text-align: right;
    }

    .source-note {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 1rem;
      padding: 0.75rem;
      background: var(--bg-secondary);
      border-radius: 0.375rem;
      font-size: 0.75rem;
      color: var(--text-muted);

      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
      }
    }

    .fallback-note {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.5rem;
      padding: 0.75rem;
      background: linear-gradient(135deg, #f59e0b20 0%, #f59e0b10 100%);
      border-left: 3px solid #f59e0b;
      border-radius: 0.375rem;
      font-size: 0.75rem;
      color: var(--text-secondary);

      mat-icon {
        font-size: 16px;
        width: 16px;
        height: 16px;
        color: #f59e0b;
      }
    }

    mat-dialog-actions {
      padding: 0.75rem 1.5rem !important;
      border-top: 1px solid var(--border-color);
    }

    /* Scrollbar styling */
    .breakdown-list::-webkit-scrollbar {
      width: 6px;
    }

    .breakdown-list::-webkit-scrollbar-track {
      background: var(--bg-secondary);
      border-radius: 3px;
    }

    .breakdown-list::-webkit-scrollbar-thumb {
      background: var(--border-color);
      border-radius: 3px;

      &:hover {
        background: var(--text-muted);
      }
    }

    @media (max-width: 500px) {
      .dialog-container {
        max-width: 100%;
      }

      .dialog-header {
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .header-title h2 {
        font-size: 1rem;
      }

      .chart-wrapper {
        height: 180px;
      }

      .breakdown-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.25rem;
      }

      .item-right {
        padding-left: 1.75rem;
      }
    }
  `]
})
export class TaxSpendingDialogComponent {
  data = inject<TaxSpendingDialogData>(MAT_DIALOG_DATA);

  // Navigation state for drill-down
  currentLevel = signal<'root' | 'subcategory'>('root');
  selectedCategory = signal<SpendingBreakdownItem | null>(null);

  // Dynamic header based on tax type
  headerIcon = computed(() => this.data.taxType === 'income_tax' ? 'account_balance' : 'security');
  headerTitle = computed(() => this.data.taxType === 'income_tax'
    ? 'Where Your Income Tax Goes'
    : 'Where Your National Insurance Goes');
  taxLabel = computed(() => this.data.taxType === 'income_tax' ? 'Your Income Tax' : 'Your National Insurance');

  spendingLookup = computed<SpendingLookupResult>(() => {
    if (this.data.taxType === 'national_insurance') {
      return getNISpendingForFiscalYear(this.data.fiscalYear);
    }
    return getSpendingForFiscalYear(this.data.fiscalYear);
  });

  spendingBreakdown = computed<SpendingBreakdownItem[]>(() => {
    const lookup = this.spendingLookup();
    return lookup.spending.categories.map(cat => ({
      ...cat,
      amount: this.data.amount * (cat.percentage / 100)
    }));
  });

  // Display data changes based on current level
  displayData = computed<SpendingBreakdownItem[]>(() => {
    if (this.currentLevel() === 'subcategory') {
      return this.calculateSubCategoryAmounts();
    }
    return this.spendingBreakdown();
  });

  chartData = computed<ChartData<'doughnut'>>(() => {
    const breakdown = this.displayData();
    return {
      labels: breakdown.map(b => b.label),
      datasets: [{
        data: breakdown.map(b => b.amount),
        backgroundColor: breakdown.map(b => b.color),
        borderWidth: 2,
        borderColor: 'var(--bg-card, #ffffff)',
        hoverBorderColor: 'var(--bg-card, #ffffff)',
        hoverBorderWidth: 3
      }]
    };
  });

  chartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '55%',
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleFont: { size: 13 },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 6,
        callbacks: {
          label: (context) => {
            const value = context.parsed;
            const breakdown = this.displayData();
            const percentage = breakdown[context.dataIndex]?.percentage ?? 0;
            return ` ${context.label}: £${value.toLocaleString('en-GB', { maximumFractionDigits: 0 })} (${percentage}%)`;
          }
        }
      }
    }
  };

  // Check if a category has sub-categories
  hasSubCategories(item: SpendingBreakdownItem): boolean {
    return !!(item.subCategories && item.subCategories.length > 0);
  }

  // Drill down into a category
  drillDown(category: SpendingBreakdownItem): void {
    if (this.hasSubCategories(category)) {
      this.selectedCategory.set(category);
      this.currentLevel.set('subcategory');
    }
  }

  // Go back to root level
  goBack(): void {
    this.currentLevel.set('root');
    this.selectedCategory.set(null);
  }

  // Calculate amounts for sub-categories
  private calculateSubCategoryAmounts(): SpendingBreakdownItem[] {
    const category = this.selectedCategory();
    if (!category?.subCategories) return [];

    // The category already has its amount calculated
    const parentAmount = category.amount;

    return category.subCategories.map(sub => ({
      ...sub,
      amount: parentAmount * (sub.percentage / 100),
      subCategories: undefined  // Sub-categories don't have further nesting
    }));
  }
}
