import { Injectable, signal, computed } from '@angular/core';
import { IncomeRecord, IncomeFormData } from '../models/income.model';

@Injectable({
  providedIn: 'root'
})
export class IncomeService {
  private readonly STORAGE_KEY = 'income-evo-records';

  private recordsSignal = signal<IncomeRecord[]>(this.loadFromStorage());

  readonly records = this.recordsSignal.asReadonly();

  readonly sortedRecords = computed(() => {
    return [...this.recordsSignal()].sort((a, b) => {
      return this.compareDates(b.periodFrom, a.periodFrom);
    });
  });

  private loadFromStorage(): IncomeRecord[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      const records = JSON.parse(data) as IncomeRecord[];
      return records.map(r => ({
        ...r,
        benefitInKind: r.benefitInKind ?? 0,
        createdAt: new Date(r.createdAt)
      }));
    }
    return [];
  }

  private saveToStorage(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.recordsSignal()));
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private calculateAmounts(data: IncomeFormData) {
    const employeePensionAmount = data.base * (data.employeePensionPercent / 100);
    const employerPensionAmount = data.base * (data.employerPensionPercent / 100);
    // TC = base + employer pension + bonus + benefit in kind
    const totalCompensation = data.base + employerPensionAmount + data.bonus + data.benefitInKind;
    return { employeePensionAmount, employerPensionAmount, totalCompensation };
  }

  private compareDates(a: string, b: string): number {
    const dateA = new Date(a);
    const dateB = new Date(b);
    return dateA.getTime() - dateB.getTime();
  }

  private calculatePercentChange(current: number, previous: number): number | null {
    if (previous === 0) return null;
    return ((current - previous) / previous) * 100;
  }

  private recalculateChanges(): void {
    const records = this.recordsSignal();
    const sorted = [...records].sort((a, b) => this.compareDates(a.periodFrom, b.periodFrom));

    sorted.forEach((record, index) => {
      if (index === 0) {
        record.baseChange = null;
        record.baseChangePercent = null;
        record.bonusChange = null;
        record.bonusChangePercent = null;
        record.tcChange = null;
        record.tcChangePercent = null;
      } else {
        const prev = sorted[index - 1];

        record.baseChange = record.base - prev.base;
        record.baseChangePercent = this.calculatePercentChange(record.base, prev.base);

        record.bonusChange = record.bonus - prev.bonus;
        record.bonusChangePercent = prev.bonus > 0 ? this.calculatePercentChange(record.bonus, prev.bonus) : null;

        record.tcChange = record.totalCompensation - prev.totalCompensation;
        record.tcChangePercent = this.calculatePercentChange(record.totalCompensation, prev.totalCompensation);
      }
    });

    this.recordsSignal.set([...records]);
    this.saveToStorage();
  }

  addRecord(data: IncomeFormData): IncomeRecord {
    const { employeePensionAmount, employerPensionAmount, totalCompensation } = this.calculateAmounts(data);

    const newRecord: IncomeRecord = {
      id: this.generateId(),
      periodFrom: data.periodFrom,
      periodTo: data.periodTo,
      base: data.base,
      employeePensionPercent: data.employeePensionPercent,
      employerPensionPercent: data.employerPensionPercent,
      bonus: data.bonus,
      benefitInKind: data.benefitInKind,
      employeePensionAmount,
      employerPensionAmount,
      totalCompensation,
      baseChange: null,
      baseChangePercent: null,
      bonusChange: null,
      bonusChangePercent: null,
      tcChange: null,
      tcChangePercent: null,
      createdAt: new Date()
    };

    this.recordsSignal.update(records => [...records, newRecord]);
    this.recalculateChanges();

    return newRecord;
  }

  addMultipleRecords(dataArray: IncomeFormData[]): IncomeRecord[] {
    const newRecords = dataArray.map(data => {
      const { employeePensionAmount, employerPensionAmount, totalCompensation } = this.calculateAmounts(data);
      return {
        id: this.generateId(),
        periodFrom: data.periodFrom,
        periodTo: data.periodTo,
        base: data.base,
        employeePensionPercent: data.employeePensionPercent,
        employerPensionPercent: data.employerPensionPercent,
        bonus: data.bonus,
        benefitInKind: data.benefitInKind,
        employeePensionAmount,
        employerPensionAmount,
        totalCompensation,
        baseChange: null,
        baseChangePercent: null,
        bonusChange: null,
        bonusChangePercent: null,
        tcChange: null,
        tcChangePercent: null,
        createdAt: new Date()
      } as IncomeRecord;
    });

    this.recordsSignal.update(records => [...records, ...newRecords]);
    this.recalculateChanges();

    return newRecords;
  }

  updateRecord(id: string, data: IncomeFormData): void {
    const { employeePensionAmount, employerPensionAmount, totalCompensation } = this.calculateAmounts(data);

    this.recordsSignal.update(records =>
      records.map(r => r.id === id ? {
        ...r,
        ...data,
        employeePensionAmount,
        employerPensionAmount,
        totalCompensation
      } : r)
    );
    this.recalculateChanges();
  }

  deleteRecord(id: string): void {
    this.recordsSignal.update(records => records.filter(r => r.id !== id));
    this.recalculateChanges();
  }

  clearAllRecords(): void {
    this.recordsSignal.set([]);
    this.saveToStorage();
  }
}
