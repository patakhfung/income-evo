# Income Evolution

A personal income tracking application built with Angular that helps you monitor your compensation over time, calculate take-home pay using historical UK tax rates, and visualize your financial growth.

## Features

### Income Records Management
- **Manual Entry**: Add income records with base salary, bonus, pension contributions (employee + employer), and benefits in kind
- **Excel Import**: Bulk upload income data via Excel files (.xlsx)
- **Period Tracking**: Track compensation across date ranges with automatic fiscal year allocation

### UK Tax Calculations
- **Historical Tax Rates**: Accurate UK Income Tax and National Insurance calculations using historical rates from FY2015/16 to FY2024/25
- **Personal Allowance Tapering**: Correctly handles the 60% effective marginal rate zone (100k-125,140)
- **Pension Salary Sacrifice**: Tax-efficient pension contributions reduce both Income Tax and NI
- **Three Tax Bands**: Basic (20%), Higher (40%), and Additional (45%) rate calculations

### Take-Home Pay Analysis
- **Fiscal Year Aggregation**: Income records automatically aggregated by UK fiscal year (April 6 - April 5)
- **Monthly Breakdown**:
  - Normal Monthly: Regular monthly take-home (base salary only)
  - Bonus Monthly: Take-home in the month bonus is paid
  - Average Monthly: Annual take-home divided by 12
- **Lifetime Totals**: Cumulative statistics for tax paid, take-home, bonuses, and pension contributions
- **Year-over-Year Changes**: Track percentage changes in take-home pay

### Compensation Overview
- **Total Compensation Tracking**: Base + Employer Pension + Bonus + Benefits in Kind
- **Change Tracking**: See how your base, bonus, and total compensation change over time

### Visualizations
- **Bar Charts**: Annual take-home pay, tax breakdown, and compensation trends
- **Doughnut Charts**: Tax vs take-home distribution

### User Experience
- **Three Themes**: Light, Warm (reader-friendly sepia), and Dark mode
- **Responsive Design**: Works on desktop and mobile
- **Offline Storage**: All data stored locally in browser (localStorage)
- **No Account Required**: Privacy-first, no data leaves your browser

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Angular 21 |
| UI Components | Angular Material |
| State Management | Angular Signals |
| Charts | Chart.js + ng2-charts |
| Excel Parsing | SheetJS (xlsx) |
| Styling | SCSS with CSS Variables |
| Build | Angular CLI |

## Project Structure

```
src/app/
├── models/
│   └── income.model.ts          # IncomeRecord and IncomeFormData interfaces
├── services/
│   ├── income.service.ts        # Income CRUD operations with localStorage persistence
│   ├── tax.service.ts           # UK tax calculations with historical rates
│   └── theme.service.ts         # Theme management (light/warm/dark)
├── components/
│   ├── income-form/             # Manual income entry form
│   ├── income-table/            # Raw income records table
│   ├── excel-upload/            # Excel file upload handler
│   ├── fiscal-year-table/       # Compensation by fiscal year
│   ├── fiscal-year-charts/      # Compensation visualizations
│   ├── take-home-table/         # Take-home pay breakdown with totals
│   └── take-home-charts/        # Take-home visualizations
├── app.ts                       # Root component
├── app.html                     # Main layout with tabs
└── app.scss                     # App-level styles
```

## Data Model

### Income Record
```typescript
interface IncomeRecord {
  id: string;
  periodFrom: string;           // YYYY-MM-DD
  periodTo: string;             // YYYY-MM-DD
  base: number;                 // Annual base salary
  bonus: number;                // Annual bonus
  employeePensionPercent: number;
  employerPensionPercent: number;
  benefitInKind: number;
  // Calculated fields
  totalCompensation: number;    // base + employer pension + bonus + BIK
  baseChange: number | null;
  tcChange: number | null;
  // ... percent changes
}
```

## UK Tax Rates Supported

| Fiscal Year | Personal Allowance | Basic Rate Limit | NI Rate |
|-------------|-------------------|------------------|---------|
| 2024/25 | 12,570 | 50,270 | 8% |
| 2023/24 | 12,570 | 50,270 | 10% |
| 2022/23 | 12,570 | 50,270 | 12% |
| 2021/22 | 12,570 | 50,270 | 12% |
| 2020/21 | 12,500 | 50,000 | 12% |
| 2019/20 | 12,500 | 50,000 | 12% |
| 2018/19 | 11,850 | 46,350 | 12% |
| 2017/18 | 11,500 | 45,000 | 12% |
| 2016/17 | 11,000 | 43,000 | 12% |
| 2015/16 | 10,600 | 42,385 | 12% |

## Getting Started

### Prerequisites
- Node.js 22+
- npm 11+

### Installation
```bash
npm install
```

### Development Server
```bash
ng serve
```
Navigate to `http://localhost:4200/`

### Production Build
```bash
ng build
```
Build artifacts are stored in the `dist/` directory.

## Usage

1. **Add Income Records**: Go to the "Records" tab, expand "Add New Income Record", and fill in your compensation details
2. **View Take-Home**: The "Take-Home" tab shows your after-tax income by fiscal year with monthly breakdowns
3. **Track Compensation**: The "Compensation" tab shows your total compensation growth over time
4. **Switch Themes**: Click the theme icon in the toolbar to toggle between Light, Warm, and Dark modes

## Privacy

All data is stored locally in your browser's localStorage. No data is sent to any server. Your financial information never leaves your device.

## License

This project is private and not licensed for distribution.
