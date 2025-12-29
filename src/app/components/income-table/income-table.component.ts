import { Component, inject, signal, ElementRef, viewChild } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { IncomeService } from '../../services/income.service';
import { ExportService } from '../../services/export.service';
import { IncomeRecord } from '../../models/income.model';

@Component({
  selector: 'app-income-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CurrencyPipe,
    DecimalPipe,
    DatePipe,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <mat-card class="table-card">
      <mat-card-header>
        <mat-card-title>Income History</mat-card-title>
        <div class="header-actions">
          @if (incomeService.records().length > 0) {
            <button mat-icon-button matTooltip="Export as CSV" (click)="exportCSV()">
              <mat-icon>table_view</mat-icon>
            </button>
            <button mat-icon-button matTooltip="Export as PDF" (click)="exportPDF()">
              <mat-icon>picture_as_pdf</mat-icon>
            </button>
            <button mat-stroked-button color="warn" (click)="onClearAll()">
              <mat-icon>delete_sweep</mat-icon>
              Clear All
            </button>
          }
        </div>
      </mat-card-header>

      <mat-card-content>
        @if (incomeService.sortedRecords().length === 0) {
          <div class="empty-state">
            <mat-icon>description</mat-icon>
            <p>No income records yet</p>
            <p class="hint">Add a record manually or upload an Excel file</p>
          </div>
        } @else {
          <div #exportContent class="table-wrapper">
            <table mat-table [dataSource]="incomeService.sortedRecords()" class="income-table">
              <!-- From Column -->
              <ng-container matColumnDef="from">
                <th mat-header-cell *matHeaderCellDef>From</th>
                <td mat-cell *matCellDef="let record">
                  @if (editingId() === record.id) {
                    <input matInput [matDatepicker]="pickerFrom" [(ngModel)]="editFromDate" class="edit-date">
                    <mat-datepicker #pickerFrom></mat-datepicker>
                  } @else {
                    <span class="period" (dblclick)="startEdit(record)">{{ record.periodFrom | date:'dd MMM yyyy' }}</span>
                  }
                </td>
              </ng-container>

              <!-- To Column -->
              <ng-container matColumnDef="to">
                <th mat-header-cell *matHeaderCellDef>To</th>
                <td mat-cell *matCellDef="let record">
                  @if (editingId() === record.id) {
                    <input matInput [matDatepicker]="pickerTo" [(ngModel)]="editToDate" class="edit-date">
                    <mat-datepicker #pickerTo></mat-datepicker>
                  } @else {
                    <span class="period" (dblclick)="startEdit(record)">{{ record.periodTo | date:'dd MMM yyyy' }}</span>
                  }
                </td>
              </ng-container>

              <!-- Base Column -->
              <ng-container matColumnDef="base">
                <th mat-header-cell *matHeaderCellDef class="text-right">Base</th>
                <td mat-cell *matCellDef="let record" class="text-right">
                  @if (editingId() === record.id) {
                    <input matInput type="number" [(ngModel)]="editData.base" class="edit-input" min="0">
                  } @else {
                    <span class="editable" (dblclick)="startEdit(record)">
                      <span class="value">{{ record.base | currency:'GBP':'symbol':'1.0-0' }}</span>
                      @if (record.baseChangePercent !== null) {
                        <span class="change-badge" [class.positive]="record.baseChangePercent > 0" [class.negative]="record.baseChangePercent < 0">
                          {{ record.baseChangePercent >= 0 ? '+' : '' }}{{ record.baseChangePercent | number:'1.1-1' }}%
                        </span>
                      }
                    </span>
                  }
                </td>
              </ng-container>

              <!-- EE % Column -->
              <ng-container matColumnDef="ee">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Employee Pension %">EE %</th>
                <td mat-cell *matCellDef="let record" class="text-right">
                  @if (editingId() === record.id) {
                    <input matInput type="number" [(ngModel)]="editData.employeePensionPercent" class="edit-input small" min="0" max="100" step="0.1">
                  } @else {
                    <span class="editable" (dblclick)="startEdit(record)">{{ record.employeePensionPercent | number:'1.1-1' }}%</span>
                  }
                </td>
              </ng-container>

              <!-- ER % Column -->
              <ng-container matColumnDef="er">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Employer Pension %">ER %</th>
                <td mat-cell *matCellDef="let record" class="text-right">
                  @if (editingId() === record.id) {
                    <input matInput type="number" [(ngModel)]="editData.employerPensionPercent" class="edit-input small" min="0" max="100" step="0.1">
                  } @else {
                    <span class="editable" (dblclick)="startEdit(record)">{{ record.employerPensionPercent | number:'1.1-1' }}%</span>
                  }
                </td>
              </ng-container>

              <!-- Bonus Column -->
              <ng-container matColumnDef="bonus">
                <th mat-header-cell *matHeaderCellDef class="text-right">Bonus</th>
                <td mat-cell *matCellDef="let record" class="text-right">
                  @if (editingId() === record.id) {
                    <input matInput type="number" [(ngModel)]="editData.bonus" class="edit-input" min="0">
                  } @else {
                    <span class="editable" (dblclick)="startEdit(record)">
                      <span class="value">{{ record.bonus | currency:'GBP':'symbol':'1.0-0' }}</span>
                      @if (record.bonusChangePercent !== null) {
                        <span class="change-badge" [class.positive]="record.bonusChangePercent > 0" [class.negative]="record.bonusChangePercent < 0">
                          {{ record.bonusChangePercent >= 0 ? '+' : '' }}{{ record.bonusChangePercent | number:'1.0-0' }}%
                        </span>
                      }
                    </span>
                  }
                </td>
              </ng-container>

              <!-- BIK Column -->
              <ng-container matColumnDef="bik">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Benefit in Kind">BIK</th>
                <td mat-cell *matCellDef="let record" class="text-right">
                  @if (editingId() === record.id) {
                    <input matInput type="number" [(ngModel)]="editData.benefitInKind" class="edit-input" min="0">
                  } @else {
                    <span class="editable" (dblclick)="startEdit(record)">{{ record.benefitInKind | currency:'GBP':'symbol':'1.0-0' }}</span>
                  }
                </td>
              </ng-container>

              <!-- Total Comp Column -->
              <ng-container matColumnDef="tc">
                <th mat-header-cell *matHeaderCellDef class="text-right" matTooltip="Total Compensation">Total Comp.</th>
                <td mat-cell *matCellDef="let record" class="text-right tc-cell">
                  @if (editingId() === record.id) {
                    <span>-</span>
                  } @else {
                    <span class="value tc-value">{{ record.totalCompensation | currency:'GBP':'symbol':'1.0-0' }}</span>
                    @if (record.tcChangePercent !== null) {
                      <span class="change-badge" [class.positive]="record.tcChangePercent > 0" [class.negative]="record.tcChangePercent < 0">
                        {{ record.tcChangePercent >= 0 ? '+' : '' }}{{ record.tcChangePercent | number:'1.1-1' }}%
                      </span>
                    }
                  }
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let record">
                  @if (editingId() === record.id) {
                    <div class="action-buttons">
                      <button mat-icon-button color="primary" matTooltip="Save" (click)="saveEdit()">
                        <mat-icon>check</mat-icon>
                      </button>
                      <button mat-icon-button matTooltip="Cancel" (click)="cancelEdit()">
                        <mat-icon>close</mat-icon>
                      </button>
                    </div>
                  } @else {
                    <div class="action-buttons">
                      <button mat-icon-button matTooltip="Edit (or double-click row)" (click)="startEdit(record)">
                        <mat-icon>edit</mat-icon>
                      </button>
                      <button mat-icon-button color="warn" matTooltip="Delete" (click)="onDelete(record)">
                        <mat-icon>delete</mat-icon>
                      </button>
                    </div>
                  }
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" [class.editing]="editingId() === row.id"></tr>
            </table>
          </div>

          <div class="table-footer">
            <span class="hint">Double-click to edit | EE = Employee pension | ER = Employer pension | BIK = Benefit in Kind | TC = Base + ER + Bonus + BIK</span>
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

        button mat-icon {
          margin-right: 0.5rem;
        }
      }

      mat-card-content {
        padding: 0;
      }
    }

    .empty-state {
      padding: 4rem 2rem;
      text-align: center;
      color: var(--text-muted);

      mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        opacity: 0.5;
        margin-bottom: 1rem;
      }

      p {
        margin: 0.25rem 0;
      }

      .hint {
        font-size: 0.875rem;
        opacity: 0.7;
      }
    }

    .table-wrapper {
      overflow-x: auto;
    }

    .income-table {
      width: 100%;

      .mat-mdc-row:hover {
        background: var(--bg-hover);
      }

      .mat-mdc-row.editing {
        background: #fffbeb;
      }
    }

    .text-right {
      text-align: right !important;
    }

    .period {
      font-weight: 500;
      cursor: pointer;

      &:hover {
        color: var(--primary-color);
      }
    }

    .editable {
      cursor: pointer;
      display: inline-flex;
      flex-direction: column;
      align-items: flex-end;

      &:hover {
        color: var(--primary-color);
      }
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

    .edit-input {
      width: 80px;
      padding: 0.25rem 0.5rem;
      border: 1px solid var(--primary-color);
      border-radius: 4px;
      text-align: right;

      &.small {
        width: 55px;
      }
    }

    .edit-date {
      width: 100px;
      padding: 0.25rem 0.5rem;
      border: 1px solid var(--primary-color);
      border-radius: 4px;
    }

    .action-buttons {
      display: flex;
      gap: 0.25rem;
      justify-content: flex-end;
    }

    .table-footer {
      padding: 0.75rem 1rem;
      border-top: 1px solid var(--border-color);
      background: var(--bg-secondary);

      .hint {
        font-size: 0.7rem;
        color: var(--text-muted);
      }
    }
  `]
})
export class IncomeTableComponent {
  incomeService = inject(IncomeService);
  private exportService = inject(ExportService);

  exportContent = viewChild<ElementRef>('exportContent');

  displayedColumns = ['from', 'to', 'base', 'ee', 'er', 'bonus', 'bik', 'tc', 'actions'];

  editingId = signal<string | null>(null);
  editFromDate: Date | null = null;
  editToDate: Date | null = null;
  editData = {
    base: 0,
    employeePensionPercent: 0,
    employerPensionPercent: 0,
    bonus: 0,
    benefitInKind: 0
  };

  startEdit(record: IncomeRecord): void {
    this.editingId.set(record.id);
    this.editFromDate = new Date(record.periodFrom);
    this.editToDate = new Date(record.periodTo);
    this.editData = {
      base: record.base,
      employeePensionPercent: record.employeePensionPercent,
      employerPensionPercent: record.employerPensionPercent,
      bonus: record.bonus,
      benefitInKind: record.benefitInKind
    };
  }

  saveEdit(): void {
    const id = this.editingId();
    if (id && this.editFromDate && this.editToDate && this.editData.base > 0) {
      this.incomeService.updateRecord(id, {
        periodFrom: this.formatDate(this.editFromDate),
        periodTo: this.formatDate(this.editToDate),
        ...this.editData
      });
      this.cancelEdit();
    }
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editFromDate = null;
    this.editToDate = null;
    this.editData = {
      base: 0,
      employeePensionPercent: 0,
      employerPensionPercent: 0,
      bonus: 0,
      benefitInKind: 0
    };
  }

  onDelete(record: IncomeRecord): void {
    if (confirm(`Delete record for ${record.periodFrom} - ${record.periodTo}?`)) {
      this.incomeService.deleteRecord(record.id);
    }
  }

  onClearAll(): void {
    if (confirm('Are you sure you want to delete all records? This cannot be undone.')) {
      this.incomeService.clearAllRecords();
    }
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  exportCSV(): void {
    this.exportService.exportIncomeRecordsToCSV(this.incomeService.sortedRecords());
  }

  async exportPDF(): Promise<void> {
    const element = this.exportContent();
    if (element) {
      await this.exportService.exportIncomeRecordsToPDF(element.nativeElement);
    }
  }
}
