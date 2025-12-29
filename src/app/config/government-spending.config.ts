/**
 * UK Government Spending Configuration
 *
 * Data sourced from HMRC Annual Tax Summary (PESA - Public Expenditure Statistical Analyses)
 * https://www.gov.uk/government/publications/how-public-spending-was-calculated-in-your-tax-summary
 *
 * This file is external configuration - edit here to update spending percentages
 * without modifying application code.
 */

export interface SpendingSubCategory {
  id: string;
  label: string;
  description: string;
  percentage: number;  // % of parent category (not total)
  color: string;
  icon: string;
}

export interface SpendingCategory {
  id: string;
  label: string;
  description: string;
  percentage: number;
  color: string;
  icon: string;
  subCategories?: SpendingSubCategory[];  // Optional nested breakdown
}

export interface FiscalYearSpending {
  fiscalYear: string;
  source: string;
  categories: SpendingCategory[];
}

/**
 * Sub-category breakdowns for major spending areas
 * These are consistent across fiscal years as the proportions are relatively stable
 * Sources: DWP, NHS England, DfE, MOD, Home Office, DfT annual reports
 */

// Welfare sub-categories (DWP benefit expenditure breakdown)
const WELFARE_SUBCATEGORIES: SpendingSubCategory[] = [
  { id: 'universal_credit', label: 'Universal Credit', description: 'Working-age benefit for those on low income or out of work', percentage: 28, color: '#a78bfa', icon: 'payments' },
  { id: 'housing_benefit', label: 'Housing Benefit', description: 'Help with rent for those on low income', percentage: 15, color: '#c4b5fd', icon: 'house' },
  { id: 'pip', label: 'Personal Independence Payment', description: 'Support for those with long-term health conditions or disabilities', percentage: 14, color: '#8b5cf6', icon: 'accessible' },
  { id: 'esa', label: 'Employment & Support Allowance', description: 'Support for those unable to work due to illness or disability', percentage: 10, color: '#7c3aed', icon: 'medical_services' },
  { id: 'child_benefit', label: 'Child Benefit', description: 'Regular payment to help with costs of raising children', percentage: 9, color: '#6d28d9', icon: 'child_care' },
  { id: 'tax_credits', label: 'Tax Credits', description: 'Working Tax Credit and Child Tax Credit (legacy benefits)', percentage: 8, color: '#5b21b6', icon: 'receipt_long' },
  { id: 'attendance_allowance', label: 'Attendance Allowance', description: 'Support for those over state pension age who need care', percentage: 5, color: '#4c1d95', icon: 'elderly_woman' },
  { id: 'carers_allowance', label: "Carer's Allowance", description: 'Payment for those who provide regular care', percentage: 4, color: '#ddd6fe', icon: 'volunteer_activism' },
  { id: 'other_welfare', label: 'Other Benefits', description: 'Includes Pension Credit, Bereavement, Industrial Injuries, etc.', percentage: 7, color: '#ede9fe', icon: 'more_horiz' }
];

// Health/NHS sub-categories (NHS England allocation)
const HEALTH_SUBCATEGORIES: SpendingSubCategory[] = [
  { id: 'hospitals', label: 'Hospital Services', description: 'Acute, specialist, and emergency hospital care', percentage: 45, color: '#fca5a5', icon: 'local_hospital' },
  { id: 'primary_care', label: 'Primary Care', description: 'GPs, dentists, opticians, and community pharmacies', percentage: 20, color: '#f87171', icon: 'medical_information' },
  { id: 'mental_health', label: 'Mental Health', description: 'Mental health services and community support', percentage: 12, color: '#ef4444', icon: 'psychology' },
  { id: 'prescriptions', label: 'Prescriptions & Pharmacy', description: 'Cost of medicines and pharmaceutical services', percentage: 10, color: '#dc2626', icon: 'medication' },
  { id: 'community_health', label: 'Community Health', description: 'District nursing, health visiting, community clinics', percentage: 8, color: '#b91c1c', icon: 'health_and_safety' },
  { id: 'nhs_admin', label: 'Administration', description: 'NHS management and administrative costs', percentage: 5, color: '#fecaca', icon: 'admin_panel_settings' }
];

// Education sub-categories (DfE breakdown)
const EDUCATION_SUBCATEGORIES: SpendingSubCategory[] = [
  { id: 'schools', label: 'Schools (5-16)', description: 'Primary and secondary school funding', percentage: 55, color: '#93c5fd', icon: 'school' },
  { id: 'higher_ed', label: 'Higher Education', description: 'Universities and student finance', percentage: 15, color: '#60a5fa', icon: 'account_balance' },
  { id: 'further_ed', label: 'Further Education', description: 'Colleges, apprenticeships, and adult learning', percentage: 12, color: '#3b82f6', icon: 'cast_for_education' },
  { id: 'early_years', label: 'Early Years', description: 'Nurseries, childcare, and pre-school provision', percentage: 10, color: '#2563eb', icon: 'child_friendly' },
  { id: 'other_education', label: 'Other Education', description: 'Special educational needs, capital projects, etc.', percentage: 8, color: '#bfdbfe', icon: 'auto_stories' }
];

// Defence sub-categories (MOD breakdown)
const DEFENCE_SUBCATEGORIES: SpendingSubCategory[] = [
  { id: 'personnel', label: 'Personnel', description: 'Armed forces pay, pensions, and welfare', percentage: 35, color: '#6b7280', icon: 'military_tech' },
  { id: 'equipment', label: 'Equipment & Support', description: 'Weapons, vehicles, ships, aircraft procurement and maintenance', percentage: 30, color: '#4b5563', icon: 'precision_manufacturing' },
  { id: 'infrastructure', label: 'Infrastructure', description: 'Military bases, facilities, and estates', percentage: 15, color: '#374151', icon: 'domain' },
  { id: 'operations', label: 'Operations', description: 'Overseas deployments and operational costs', percentage: 12, color: '#1f2937', icon: 'radar' },
  { id: 'other_defence', label: 'Other Defence', description: 'Research, development, and miscellaneous', percentage: 8, color: '#9ca3af', icon: 'science' }
];

// Public Order sub-categories (Home Office breakdown)
const PUBLIC_ORDER_SUBCATEGORIES: SpendingSubCategory[] = [
  { id: 'police', label: 'Police', description: 'Police forces and policing services', percentage: 55, color: '#38bdf8', icon: 'local_police' },
  { id: 'prisons', label: 'Prisons & Probation', description: 'Prison service and offender management', percentage: 20, color: '#0ea5e9', icon: 'gavel' },
  { id: 'courts', label: 'Courts & Legal', description: 'Court services, legal aid, and tribunals', percentage: 15, color: '#0284c7', icon: 'balance' },
  { id: 'fire', label: 'Fire Services', description: 'Fire and rescue services', percentage: 10, color: '#7dd3fc', icon: 'local_fire_department' }
];

// Transport sub-categories (DfT breakdown)
const TRANSPORT_SUBCATEGORIES: SpendingSubCategory[] = [
  { id: 'roads', label: 'Roads', description: 'Strategic roads, highways, and road maintenance', percentage: 35, color: '#5eead4', icon: 'add_road' },
  { id: 'rail', label: 'Rail', description: 'Railway infrastructure and subsidies', percentage: 30, color: '#14b8a6', icon: 'train' },
  { id: 'local_transport', label: 'Local Transport', description: 'Buses, trams, cycling, and local infrastructure', percentage: 20, color: '#0d9488', icon: 'directions_bus' },
  { id: 'aviation_maritime', label: 'Aviation & Maritime', description: 'Airports, ports, and shipping support', percentage: 15, color: '#99f6e4', icon: 'flight' }
];

// Business & Industry sub-categories
const BUSINESS_SUBCATEGORIES: SpendingSubCategory[] = [
  { id: 'business_support', label: 'Business Support', description: 'Grants, loans, and support schemes for businesses', percentage: 35, color: '#fde047', icon: 'business_center' },
  { id: 'innovation', label: 'Research & Innovation', description: 'R&D funding and innovation support', percentage: 25, color: '#facc15', icon: 'lightbulb' },
  { id: 'trade', label: 'Trade & Investment', description: 'Export support and inward investment', percentage: 20, color: '#eab308', icon: 'trending_up' },
  { id: 'employment', label: 'Employment Support', description: 'Job centres and employment programmes', percentage: 12, color: '#ca8a04', icon: 'work' },
  { id: 'other_business', label: 'Other', description: 'Regulation, competition, and other business services', percentage: 8, color: '#fef9c3', icon: 'more_horiz' }
];

// Map of category IDs to their sub-categories
const SUBCATEGORY_MAP: Record<string, SpendingSubCategory[]> = {
  'welfare': WELFARE_SUBCATEGORIES,
  'health': HEALTH_SUBCATEGORIES,
  'education': EDUCATION_SUBCATEGORIES,
  'defence': DEFENCE_SUBCATEGORIES,
  'public_order': PUBLIC_ORDER_SUBCATEGORIES,
  'transport': TRANSPORT_SUBCATEGORIES,
  'business': BUSINESS_SUBCATEGORIES
};

// Helper to add sub-categories to a category
function withSubCategories(category: Omit<SpendingCategory, 'subCategories'>): SpendingCategory {
  const subCats = SUBCATEGORY_MAP[category.id];
  return subCats ? { ...category, subCategories: subCats } : category;
}

/**
 * UK Government Spending Breakdown by Fiscal Year
 * Percentages represent share of total managed expenditure
 */
export const GOVERNMENT_SPENDING_BY_YEAR: Record<string, FiscalYearSpending> = {
  '2024/25': {
    fiscalYear: '2024/25',
    source: 'HMRC Annual Tax Summary (PESA 2024 - Projected)',
    categories: [
      withSubCategories({ id: 'welfare', label: 'Welfare', description: 'Benefits including Universal Credit, disability benefits, housing benefit', percentage: 20.8, color: '#8b5cf6', icon: 'favorite' }),
      withSubCategories({ id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 20.5, color: '#ef4444', icon: 'local_hospital' }),
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 11.8, color: '#f97316', icon: 'elderly' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 10.5, color: '#64748b', icon: 'account_balance' },
      withSubCategories({ id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 10.4, color: '#3b82f6', icon: 'school' }),
      withSubCategories({ id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.5, color: '#374151', icon: 'security' }),
      withSubCategories({ id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.3, color: '#0ea5e9', icon: 'gavel' }),
      withSubCategories({ id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.0, color: '#14b8a6', icon: 'directions_bus' }),
      withSubCategories({ id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 3.8, color: '#eab308', icon: 'business' }),
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.0, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.9, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.5, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.3, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 0.8, color: '#06b6d4', icon: 'public' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 0.9, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2023/24': {
    fiscalYear: '2023/24',
    source: 'HMRC Annual Tax Summary (PESA 2024)',
    categories: [
      withSubCategories({ id: 'welfare', label: 'Welfare', description: 'Benefits including Universal Credit, disability benefits, housing benefit', percentage: 21.6, color: '#8b5cf6', icon: 'favorite' }),
      withSubCategories({ id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 20.2, color: '#ef4444', icon: 'local_hospital' }),
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 11.4, color: '#f97316', icon: 'elderly' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 11.1, color: '#64748b', icon: 'account_balance' },
      withSubCategories({ id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 10.2, color: '#3b82f6', icon: 'school' }),
      withSubCategories({ id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.2, color: '#374151', icon: 'security' }),
      withSubCategories({ id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.4, color: '#0ea5e9', icon: 'gavel' }),
      withSubCategories({ id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.2, color: '#14b8a6', icon: 'directions_bus' }),
      withSubCategories({ id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 4.2, color: '#eab308', icon: 'business' }),
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.1, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.8, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.4, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.2, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 0.7, color: '#06b6d4', icon: 'public' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 0.3, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2022/23': {
    fiscalYear: '2022/23',
    source: 'HMRC Annual Tax Summary (PESA 2023)',
    categories: [
      withSubCategories({ id: 'welfare', label: 'Welfare', description: 'Benefits including Universal Credit, disability benefits, housing benefit', percentage: 19.8, color: '#8b5cf6', icon: 'favorite' }),
      withSubCategories({ id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 19.3, color: '#ef4444', icon: 'local_hospital' }),
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 12.4, color: '#f97316', icon: 'elderly' },
      withSubCategories({ id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 11.0, color: '#3b82f6', icon: 'school' }),
      withSubCategories({ id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development (COVID support)', percentage: 8.3, color: '#eab308', icon: 'business' }),
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 7.3, color: '#64748b', icon: 'account_balance' },
      withSubCategories({ id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.3, color: '#374151', icon: 'security' }),
      withSubCategories({ id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.6, color: '#14b8a6', icon: 'directions_bus' }),
      withSubCategories({ id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.4, color: '#0ea5e9', icon: 'gavel' }),
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.2, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.6, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.5, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.4, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 0.5, color: '#06b6d4', icon: 'public' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 0.4, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2021/22': {
    fiscalYear: '2021/22',
    source: 'HMRC Annual Tax Summary (PESA 2022)',
    categories: [
      withSubCategories({ id: 'welfare', label: 'Welfare', description: 'Benefits including Universal Credit, disability benefits, housing benefit', percentage: 19.1, color: '#8b5cf6', icon: 'favorite' }),
      withSubCategories({ id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 20.4, color: '#ef4444', icon: 'local_hospital' }),
      withSubCategories({ id: 'business', label: 'Business & Industry', description: 'COVID-19 business support schemes', percentage: 13.5, color: '#eab308', icon: 'business' }),
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 10.8, color: '#f97316', icon: 'elderly' },
      withSubCategories({ id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 9.8, color: '#3b82f6', icon: 'school' }),
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.1, color: '#64748b', icon: 'account_balance' },
      withSubCategories({ id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 4.6, color: '#374151', icon: 'security' }),
      withSubCategories({ id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.5, color: '#14b8a6', icon: 'directions_bus' }),
      withSubCategories({ id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.0, color: '#0ea5e9', icon: 'gavel' }),
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.3, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.8, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.6, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.5, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 0.5, color: '#06b6d4', icon: 'public' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 0.5, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2020/21': {
    fiscalYear: '2020/21',
    source: 'HMRC Annual Tax Summary (PESA 2021)',
    categories: [
      { id: 'business', label: 'Business & Industry', description: 'COVID-19 furlough and business support', percentage: 22.1, color: '#eab308', icon: 'business' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and COVID response', percentage: 18.8, color: '#ef4444', icon: 'local_hospital' },
      { id: 'welfare', label: 'Welfare', description: 'Benefits including Universal Credit, disability benefits', percentage: 16.8, color: '#8b5cf6', icon: 'favorite' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 9.6, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 8.6, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 4.3, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 4.1, color: '#374151', icon: 'security' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.5, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 3.7, color: '#0ea5e9', icon: 'gavel' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.1, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.7, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.5, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.2, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 0.6, color: '#06b6d4', icon: 'public' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 0.4, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2019/20': {
    fiscalYear: '2019/20',
    source: 'HMRC Annual Tax Summary (PESA 2020)',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including Universal Credit, disability benefits', percentage: 21.2, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 20.5, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 12.8, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 11.6, color: '#3b82f6', icon: 'school' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.4, color: '#374151', icon: 'security' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.2, color: '#64748b', icon: 'account_balance' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.5, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.3, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 4.1, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.3, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.9, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.7, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.6, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 1.4, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 1.1, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 0.4, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2018/19': {
    fiscalYear: '2018/19',
    source: 'HMRC Annual Tax Summary (PESA 2019)',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including Universal Credit, disability benefits', percentage: 21.5, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 20.0, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 12.9, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 11.8, color: '#3b82f6', icon: 'school' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.3, color: '#374151', icon: 'security' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.6, color: '#64748b', icon: 'account_balance' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.4, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.2, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 3.8, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.2, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.8, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.6, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.5, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 1.5, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 1.3, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 0.6, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2017/18': {
    fiscalYear: '2017/18',
    source: 'HMRC Annual Tax Summary (PESA 2018)',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 22.1, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 19.9, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 12.7, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 11.9, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.8, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.2, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.3, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.1, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 3.5, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.1, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.7, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.5, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.5, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 1.6, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 1.4, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 0.7, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2016/17': {
    fiscalYear: '2016/17',
    source: 'HMRC Annual Tax Summary (PESA 2017)',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 23.8, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 19.8, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 12.4, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 12.0, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.3, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.3, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.2, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 4.0, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 2.9, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.0, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.6, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.5, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.5, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 1.3, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 1.0, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 1.4, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2015/16': {
    fiscalYear: '2015/16',
    source: 'HMRC Annual Tax Summary (PESA 2016)',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 24.5, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 19.2, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 12.1, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 12.2, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.0, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.4, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.3, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 3.8, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 2.7, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.0, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.5, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.5, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.5, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 1.3, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 1.1, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 1.9, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2014/15': {
    fiscalYear: '2014/15',
    source: 'HM Treasury PESA 2015',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 25.1, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 18.8, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 11.8, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 12.5, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.2, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.5, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.5, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 3.5, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 2.4, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.1, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.6, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.6, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.6, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 1.2, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 1.0, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 1.6, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2013/14': {
    fiscalYear: '2013/14',
    source: 'HM Treasury PESA 2014',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 25.3, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 18.5, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 11.5, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 12.7, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.4, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.6, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.6, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 3.3, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 2.3, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.2, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.7, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.7, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.6, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 1.1, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 0.9, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 1.6, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2012/13': {
    fiscalYear: '2012/13',
    source: 'HM Treasury PESA 2013',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 25.6, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 18.2, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 11.2, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 13.0, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.5, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 5.8, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.7, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 3.1, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 2.2, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.3, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.8, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.8, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.5, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 1.0, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 0.8, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 1.5, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2011/12': {
    fiscalYear: '2011/12',
    source: 'HM Treasury PESA 2012',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 25.8, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 17.9, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 10.9, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 13.3, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 5.2, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 6.0, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.8, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 3.0, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 2.1, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.4, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 1.9, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 1.9, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.5, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 0.9, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 0.8, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 1.6, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2010/11': {
    fiscalYear: '2010/11',
    source: 'HM Treasury PESA 2011',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 25.5, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 17.6, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 10.6, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 13.6, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 4.8, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 6.2, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 4.9, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 3.2, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 2.3, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.5, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 2.0, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 2.0, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.5, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 0.8, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 0.7, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 1.8, color: '#9ca3af', icon: 'more_horiz' }
    ]
  },
  '2009/10': {
    fiscalYear: '2009/10',
    source: 'HM Treasury PESA 2010 (Post Financial Crisis)',
    categories: [
      { id: 'welfare', label: 'Welfare', description: 'Benefits including tax credits, disability benefits', percentage: 24.8, color: '#8b5cf6', icon: 'favorite' },
      { id: 'health', label: 'Health (NHS)', description: 'National Health Service and related health services', percentage: 17.3, color: '#ef4444', icon: 'local_hospital' },
      { id: 'state_pensions', label: 'State Pensions', description: 'State pension payments to retirees', percentage: 10.2, color: '#f97316', icon: 'elderly' },
      { id: 'education', label: 'Education', description: 'Schools, universities, and training programmes', percentage: 14.0, color: '#3b82f6', icon: 'school' },
      { id: 'debt_interest', label: 'National Debt Interest', description: 'Interest payments on government borrowing', percentage: 4.2, color: '#64748b', icon: 'account_balance' },
      { id: 'defence', label: 'Defence', description: 'Military and national security', percentage: 6.5, color: '#374151', icon: 'security' },
      { id: 'public_order', label: 'Public Order & Safety', description: 'Police, courts, prisons, fire services', percentage: 5.0, color: '#0ea5e9', icon: 'gavel' },
      { id: 'transport', label: 'Transport', description: 'Roads, railways, public transport infrastructure', percentage: 3.4, color: '#14b8a6', icon: 'directions_bus' },
      { id: 'business', label: 'Business & Industry', description: 'Support for businesses and economic development', percentage: 2.5, color: '#eab308', icon: 'business' },
      { id: 'gov_admin', label: 'Government Administration', description: 'Running of government departments', percentage: 2.6, color: '#a855f7', icon: 'apartment' },
      { id: 'housing', label: 'Housing & Utilities', description: 'Social housing and community services', percentage: 2.2, color: '#22c55e', icon: 'home' },
      { id: 'environment', label: 'Environment', description: 'Environmental protection and climate initiatives', percentage: 2.1, color: '#10b981', icon: 'eco' },
      { id: 'culture', label: 'Culture & Recreation', description: 'Arts, sports, libraries, recreation', percentage: 1.6, color: '#f472b6', icon: 'palette' },
      { id: 'overseas_aid', label: 'Overseas Aid', description: 'International development assistance', percentage: 0.7, color: '#06b6d4', icon: 'public' },
      { id: 'eu_payments', label: 'EU Transactions', description: 'Net contribution to EU budget', percentage: 0.6, color: '#6366f1', icon: 'euro' },
      { id: 'other', label: 'Other', description: 'Miscellaneous government expenditure', percentage: 2.3, color: '#9ca3af', icon: 'more_horiz' }
    ]
  }
};

// Default to latest year
const DEFAULT_YEAR = '2024/25';

/**
 * National Insurance Fund Spending Breakdown
 * NI contributions are ring-fenced and primarily fund State Pension and contributory benefits
 * Source: DWP National Insurance Fund Accounts
 */
export const NI_FUND_SPENDING: FiscalYearSpending = {
  fiscalYear: 'All Years',
  source: 'DWP National Insurance Fund Accounts (typical allocation)',
  categories: [
    { id: 'state_pension', label: 'State Pension', description: 'State pension payments to retirees - the primary purpose of NI', percentage: 89.5, color: '#f97316', icon: 'elderly' },
    { id: 'esa', label: 'Employment & Support Allowance', description: 'Support for those unable to work due to illness or disability', percentage: 4.2, color: '#8b5cf6', icon: 'accessible' },
    { id: 'jsa', label: "Jobseeker's Allowance", description: 'Contributory benefit for those seeking employment', percentage: 0.8, color: '#3b82f6', icon: 'work_outline' },
    { id: 'bereavement', label: 'Bereavement Benefits', description: 'Support for bereaved spouses and partners', percentage: 0.6, color: '#64748b', icon: 'volunteer_activism' },
    { id: 'maternity', label: 'Maternity Allowance', description: 'Payments for pregnant women not eligible for statutory maternity pay', percentage: 0.5, color: '#f472b6', icon: 'pregnant_woman' },
    { id: 'nhs_allocation', label: 'NHS Allocation', description: 'Portion of NI allocated to National Health Service', percentage: 2.8, color: '#ef4444', icon: 'local_hospital' },
    { id: 'admin', label: 'Administration', description: 'Cost of running the National Insurance system', percentage: 1.6, color: '#9ca3af', icon: 'settings' }
  ]
};

export type TaxType = 'income_tax' | 'national_insurance';

export interface SpendingLookupResult {
  spending: FiscalYearSpending;
  requestedYear: string;
  actualYear: string;
  isExactMatch: boolean;
  taxType: TaxType;
}

/**
 * Get government spending data for Income Tax by fiscal year
 * Falls back to the nearest available year if specific year data is unavailable
 */
export function getSpendingForFiscalYear(fiscalYear: string): SpendingLookupResult {
  // Convert "FY2023/24" format to "2023/24"
  const yearKey = fiscalYear.replace('FY', '');

  // Exact match
  if (GOVERNMENT_SPENDING_BY_YEAR[yearKey]) {
    return {
      spending: GOVERNMENT_SPENDING_BY_YEAR[yearKey],
      requestedYear: yearKey,
      actualYear: yearKey,
      isExactMatch: true,
      taxType: 'income_tax'
    };
  }

  // Find nearest available year
  const availableYears = Object.keys(GOVERNMENT_SPENDING_BY_YEAR).sort();
  const requestedStart = parseInt(yearKey.split('/')[0]);

  let nearestYear = DEFAULT_YEAR;
  let minDiff = Infinity;

  for (const year of availableYears) {
    const yearStart = parseInt(year.split('/')[0]);
    const diff = Math.abs(yearStart - requestedStart);
    if (diff < minDiff) {
      minDiff = diff;
      nearestYear = year;
    }
  }

  return {
    spending: GOVERNMENT_SPENDING_BY_YEAR[nearestYear],
    requestedYear: yearKey,
    actualYear: nearestYear,
    isExactMatch: false,
    taxType: 'income_tax'
  };
}

/**
 * Get National Insurance Fund spending breakdown
 * NI allocation is relatively stable year-to-year, dominated by State Pension
 */
export function getNISpendingForFiscalYear(fiscalYear: string): SpendingLookupResult {
  const yearKey = fiscalYear.replace('FY', '');

  return {
    spending: NI_FUND_SPENDING,
    requestedYear: yearKey,
    actualYear: 'All Years',
    isExactMatch: true, // NI breakdown is consistent across years
    taxType: 'national_insurance'
  };
}

/**
 * Get all available fiscal years with spending data
 */
export function getAvailableSpendingYears(): string[] {
  return Object.keys(GOVERNMENT_SPENDING_BY_YEAR).sort().reverse();
}
