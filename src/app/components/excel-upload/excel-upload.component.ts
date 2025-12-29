import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import * as XLSX from 'xlsx';
import { IncomeService } from '../../services/income.service';
import { IncomeFormData } from '../../models/income.model';

@Component({
  selector: 'app-excel-upload',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  template: `
    <div class="upload-container">
      <div
        class="drop-zone"
        [class.dragover]="isDragOver()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)"
        (click)="fileInput.click()"
      >
        <input
          type="file"
          #fileInput
          accept=".xlsx,.xls,.csv"
          (change)="onFileSelected($event)"
          hidden
        />
        <div class="drop-content">
          <mat-icon class="upload-icon">cloud_upload</mat-icon>
          <p class="primary-text">Drag & drop your Excel file here</p>
          <p class="secondary-text">or</p>
          <button mat-flat-button color="primary" (click)="$event.stopPropagation(); fileInput.click()">
            <mat-icon>folder_open</mat-icon>
            Browse Files
          </button>
        </div>
      </div>

      @if (error()) {
        <div class="message error-message">
          <mat-icon>error</mat-icon>
          {{ error() }}
        </div>
      }

      @if (successMessage()) {
        <div class="message success-message">
          <mat-icon>check_circle</mat-icon>
          {{ successMessage() }}
        </div>
      }

      <div class="format-hint">
        <div class="format-header">
          <div>
            <h4>Expected columns:</h4>
            <code>periodFrom, periodTo, base, employeePensionPercent, employerPensionPercent, bonus</code>
          </div>
          <button mat-stroked-button (click)="downloadTemplate()">
            <mat-icon>download</mat-icon>
            Download Template
          </button>
        </div>
        <div class="format-examples">
          <h4>Notes:</h4>
          <ul>
            <li><code>employeePensionPercent</code> - Your contribution (deducted from salary)</li>
            <li><code>employerPensionPercent</code> - Company contribution (added to TC)</li>
            <li>Gaps between periods are allowed</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .upload-container {
      padding: 1rem 0;
    }

    .drop-zone {
      border: 2px dashed var(--border-color);
      border-radius: 12px;
      padding: 3rem 2rem;
      text-align: center;
      transition: all 0.3s ease;
      background: var(--bg-secondary);
      cursor: pointer;

      &:hover, &.dragover {
        border-color: var(--primary-color);
        background: var(--bg-hover);
      }
    }

    .drop-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;

      .upload-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: var(--text-muted);
        margin-bottom: 0.5rem;
      }

      .primary-text {
        margin: 0;
        color: var(--text-secondary);
        font-weight: 500;
      }

      .secondary-text {
        margin: 0;
        font-size: 0.875rem;
        color: var(--text-muted);
      }

      button mat-icon {
        margin-right: 0.5rem;
      }
    }

    .message {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-top: 1rem;
      padding: 1rem;
      border-radius: 8px;

      mat-icon {
        flex-shrink: 0;
      }
    }

    .error-message {
      background: #fee2e2;
      color: #dc2626;
    }

    .success-message {
      background: #dcfce7;
      color: #16a34a;
    }

    .format-hint {
      margin-top: 1.5rem;
      padding: 1rem;
      background: var(--bg-secondary);
      border-radius: 8px;

      h4 {
        margin: 0 0 0.5rem 0;
        font-size: 0.875rem;
        color: var(--text-muted);
      }

      code {
        font-size: 0.75rem;
        color: var(--text-primary);
      }
    }

    .format-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;

      button mat-icon {
        margin-right: 0.5rem;
      }
    }

    .format-examples {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-color);

      ul {
        margin: 0;
        padding-left: 1.25rem;
        font-size: 0.8rem;
        color: var(--text-secondary);

        li {
          margin: 0.25rem 0;
        }

        code {
          background: white;
          padding: 0.125rem 0.375rem;
          border-radius: 4px;
          font-weight: 500;
        }
      }
    }
  `]
})
export class ExcelUploadComponent {
  private incomeService = inject(IncomeService);

  isDragOver = signal(false);
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processFile(input.files[0]);
      input.value = '';
    }
  }

  private processFile(file: File): void {
    this.error.set(null);
    this.successMessage.set(null);

    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];

    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/i)) {
      this.error.set('Please upload an Excel file (.xlsx, .xls) or CSV file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);

        const records = this.parseRecords(jsonData);
        if (records.length > 0) {
          this.incomeService.addMultipleRecords(records);
          this.successMessage.set(`Successfully imported ${records.length} record(s).`);
        } else {
          this.error.set('No valid records found in the file.');
        }
      } catch (err) {
        this.error.set('Failed to parse the file. Please check the format.');
        console.error(err);
      }
    };

    reader.onerror = () => {
      this.error.set('Failed to read the file.');
    };

    reader.readAsBinaryString(file);
  }

  private parseRecords(data: any[]): IncomeFormData[] {
    const records: IncomeFormData[] = [];

    for (const row of data) {
      const periodFrom = this.parseDate(row['periodFrom'] || row['PeriodFrom'] || row['period_from'] || row['from'] || row['From']);
      const periodTo = this.parseDate(row['periodTo'] || row['PeriodTo'] || row['period_to'] || row['to'] || row['To']);
      const base = this.parseNumber(row['base'] || row['Base'] || row['BASE'] || row['salary'] || row['Salary']);
      const employeePensionPercent = this.parseNumber(
        row['employeePensionPercent'] || row['employee_pension_percent'] || row['employeePension'] ||
        row['EE %'] || row['ee %'] || row['EE'] || 0
      );
      const employerPensionPercent = this.parseNumber(
        row['employerPensionPercent'] || row['employer_pension_percent'] || row['employerPension'] ||
        row['ER %'] || row['er %'] || row['ER'] || 0
      );
      const bonus = this.parseNumber(row['bonus'] || row['Bonus'] || row['BONUS'] || 0);
      const benefitInKind = this.parseNumber(
        row['benefitInKind'] || row['benefit_in_kind'] || row['BIK'] || row['bik'] || 0
      );

      if (periodFrom && periodTo && !isNaN(base)) {
        records.push({
          periodFrom,
          periodTo,
          base,
          employeePensionPercent: isNaN(employeePensionPercent) ? 0 : employeePensionPercent,
          employerPensionPercent: isNaN(employerPensionPercent) ? 0 : employerPensionPercent,
          bonus: isNaN(bonus) ? 0 : bonus,
          benefitInKind: isNaN(benefitInKind) ? 0 : benefitInKind
        });
      }
    }

    return records;
  }

  private parseDate(value: any): string {
    if (!value) return '';

    if (typeof value === 'number') {
      const date = XLSX.SSF.parse_date_code(value);
      if (date) {
        const year = date.y;
        const month = String(date.m).padStart(2, '0');
        const day = String(date.d).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
    }

    if (typeof value === 'string') {
      const dateMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (dateMatch) {
        return value;
      }

      const parsed = new Date(value);
      if (!isNaN(parsed.getTime())) {
        return parsed.toISOString().split('T')[0];
      }
    }

    return '';
  }

  private parseNumber(value: any): number {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const cleaned = value.replace(/[,$£€]/g, '').trim();
      return parseFloat(cleaned);
    }
    return NaN;
  }

  downloadTemplate(): void {
    const sampleData = [
      { periodFrom: '2024-01-01', periodTo: '2024-03-31', base: 50000, employeePensionPercent: 5, employerPensionPercent: 5, bonus: 0, benefitInKind: 500 },
      { periodFrom: '2024-04-01', periodTo: '2024-06-30', base: 52000, employeePensionPercent: 5, employerPensionPercent: 6, bonus: 2500, benefitInKind: 500 },
      { periodFrom: '2024-09-01', periodTo: '2024-12-31', base: 55000, employeePensionPercent: 6, employerPensionPercent: 8, bonus: 0, benefitInKind: 1000 },
      { periodFrom: '2025-01-01', periodTo: '2025-06-30', base: 60000, employeePensionPercent: 6, employerPensionPercent: 10, bonus: 5000, benefitInKind: 1000 },
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);

    const columnWidths = [
      { wch: 12 },
      { wch: 12 },
      { wch: 10 },
      { wch: 20 },
      { wch: 20 },
      { wch: 10 },
      { wch: 14 },
    ];
    worksheet['!cols'] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Income Data');

    XLSX.writeFile(workbook, 'income-template.xlsx');
  }
}
