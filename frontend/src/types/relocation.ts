export type HomeCurrency = "INR" | "CNY" | "USD" | "IDR" | "EUR";

export interface RelocationPlanInput {
  name: string;
  home_currency: HomeCurrency;
  current_savings: number;
  initial_relocation_costs_jpy: number;
  monthly_living_expenses_jpy: number;
  monthly_take_home_salary_jpy: number;
}

export interface RelocationPlan extends RelocationPlanInput {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface RelocationAnalysis {
  home_currency: string;
  destination_currency: string;
  current_savings: number;
  exchange_rate: number;
  rate_date: string | null;
  savings_in_jpy: number;
  initial_relocation_costs_jpy: number;
  initial_relocation_costs_home_currency: number;
  remaining_savings_jpy: number;
  remaining_savings_home_currency: number;
  monthly_living_expenses_jpy: number;
  monthly_take_home_salary_jpy: number;
  monthly_surplus_or_deficit_jpy: number;
  financial_buffer_months: number;
  provider: string;
  assumptions: string[];
}

export const CURRENCIES: {
  code: HomeCurrency;
  name: string;
  symbol: string;
  flag: string;
}[] = [
  { code: "INR", name: "Indian Rupee", symbol: "₹", flag: "🇮🇳" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", flag: "🇨🇳" },
  { code: "USD", name: "US Dollar", symbol: "$", flag: "🇺🇸" },
  { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp", flag: "🇮🇩" },
  { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺" },
];
