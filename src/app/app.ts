import { Component, signal, ViewChild, inject } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTabsModule, MatTabGroup } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ExcelUploadComponent } from './components/excel-upload/excel-upload.component';
import { IncomeFormComponent } from './components/income-form/income-form.component';
import { IncomeTableComponent } from './components/income-table/income-table.component';
import { FiscalYearTableComponent } from './components/fiscal-year-table/fiscal-year-table.component';
import { FiscalYearChartsComponent } from './components/fiscal-year-charts/fiscal-year-charts.component';
import { TakeHomeTableComponent } from './components/take-home-table/take-home-table.component';
import { TakeHomeChartsComponent } from './components/take-home-charts/take-home-charts.component';
import { ThemeService, Theme } from './services/theme.service';

@Component({
  selector: 'app-root',
  imports: [
    MatToolbarModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    MatExpansionModule,
    MatMenuModule,
    MatTooltipModule,
    ExcelUploadComponent,
    IncomeFormComponent,
    IncomeTableComponent,
    FiscalYearTableComponent,
    FiscalYearChartsComponent,
    TakeHomeTableComponent,
    TakeHomeChartsComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  @ViewChild('tabGroup') tabGroup!: MatTabGroup;

  themeService = inject(ThemeService);
  selectedTabIndex = signal(0);

  getThemeIcon(): string {
    switch (this.themeService.currentTheme()) {
      case 'light': return 'light_mode';
      case 'warm': return 'wb_sunny';
      case 'dark': return 'dark_mode';
    }
  }

  getThemeLabel(): string {
    switch (this.themeService.currentTheme()) {
      case 'light': return 'Light';
      case 'warm': return 'Warm';
      case 'dark': return 'Dark';
    }
  }

  setTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
  }
}
