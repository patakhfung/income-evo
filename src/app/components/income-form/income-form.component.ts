import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { IncomeService } from '../../services/income.service';
import { IncomeFormData, IncomeRecord } from '../../models/income.model';

@Component({
  selector: 'app-income-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  template: `
    <form class="income-form" (ngSubmit)="onSubmit()">
      <div class="form-grid">
        <mat-form-field appearance="outline">
          <mat-label>Period From</mat-label>
          <input matInput [matDatepicker]="pickerFrom" [(ngModel)]="periodFromDate" name="periodFrom" required>
          <mat-datepicker-toggle matIconSuffix [for]="pickerFrom"></mat-datepicker-toggle>
          <mat-datepicker #pickerFrom></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Period To</mat-label>
          <input matInput [matDatepicker]="pickerTo" [(ngModel)]="periodToDate" name="periodTo" required>
          <mat-datepicker-toggle matIconSuffix [for]="pickerTo"></mat-datepicker-toggle>
          <mat-datepicker #pickerTo></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Base Salary</mat-label>
          <input matInput type="number" [(ngModel)]="formData.base" name="base" placeholder="e.g., 50000" required min="0">
          <span matTextPrefix>£&nbsp;</span>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Employee Pension %</mat-label>
          <input matInput type="number" [(ngModel)]="formData.employeePensionPercent" name="employeePensionPercent" placeholder="e.g., 5" min="0" max="100" step="0.1">
          <span matTextSuffix>&nbsp;%</span>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Employer Pension %</mat-label>
          <input matInput type="number" [(ngModel)]="formData.employerPensionPercent" name="employerPensionPercent" placeholder="e.g., 5" min="0" max="100" step="0.1">
          <span matTextSuffix>&nbsp;%</span>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Bonus</mat-label>
          <input matInput type="number" [(ngModel)]="formData.bonus" name="bonus" placeholder="e.g., 5000" min="0">
          <span matTextPrefix>£&nbsp;</span>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Benefit in Kind</mat-label>
          <input matInput type="number" [(ngModel)]="formData.benefitInKind" name="benefitInKind" placeholder="e.g., 1000" min="0">
          <span matTextPrefix>£&nbsp;</span>
        </mat-form-field>
      </div>

      <div class="form-actions">
        @if (editingRecord()) {
          <button mat-stroked-button type="button" (click)="cancelEdit()">Cancel</button>
        }
        <button mat-flat-button color="primary" type="submit">
          <mat-icon>{{ editingRecord() ? 'save' : 'add' }}</mat-icon>
          {{ editingRecord() ? 'Update' : 'Add' }} Record
        </button>
      </div>
    </form>
  `,
  styles: [`
    .income-form {
      padding: 1rem 0;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 0.5rem 1rem;
    }

    mat-form-field {
      width: 100%;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);

      button {
        mat-icon {
          margin-right: 0.5rem;
        }
      }
    }
  `]
})
export class IncomeFormComponent {
  private incomeService = inject(IncomeService);

  editingRecord = signal<IncomeRecord | null>(null);
  recordSaved = output<void>();

  periodFromDate: Date | null = null;
  periodToDate: Date | null = null;

  formData: Omit<IncomeFormData, 'periodFrom' | 'periodTo'> & { periodFrom?: string; periodTo?: string } = {
    base: 0,
    employeePensionPercent: 0,
    employerPensionPercent: 0,
    bonus: 0,
    benefitInKind: 0
  };

  setEditRecord(record: IncomeRecord): void {
    this.editingRecord.set(record);
    this.periodFromDate = new Date(record.periodFrom);
    this.periodToDate = new Date(record.periodTo);
    this.formData = {
      base: record.base,
      employeePensionPercent: record.employeePensionPercent,
      employerPensionPercent: record.employerPensionPercent,
      bonus: record.bonus,
      benefitInKind: record.benefitInKind
    };
  }

  cancelEdit(): void {
    this.editingRecord.set(null);
    this.resetForm();
  }

  onSubmit(): void {
    if (!this.periodFromDate || !this.periodToDate || this.formData.base <= 0) {
      return;
    }

    const data: IncomeFormData = {
      periodFrom: this.formatDate(this.periodFromDate),
      periodTo: this.formatDate(this.periodToDate),
      base: this.formData.base,
      employeePensionPercent: this.formData.employeePensionPercent,
      employerPensionPercent: this.formData.employerPensionPercent,
      bonus: this.formData.bonus,
      benefitInKind: this.formData.benefitInKind
    };

    const editing = this.editingRecord();
    if (editing) {
      this.incomeService.updateRecord(editing.id, data);
    } else {
      this.incomeService.addRecord(data);
    }

    this.resetForm();
    this.editingRecord.set(null);
    this.recordSaved.emit();
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private resetForm(): void {
    this.periodFromDate = null;
    this.periodToDate = null;
    this.formData = {
      base: 0,
      employeePensionPercent: 0,
      employerPensionPercent: 0,
      bonus: 0,
      benefitInKind: 0
    };
  }
}
