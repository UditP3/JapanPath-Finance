export type ExpenseCategory =
  | "rent"
  | "food"
  | "utilities"
  | "transport"
  | "communication"
  | "healthcare"
  | "entertainment"
  | "shopping"
  | "other";

export type ExpenseFrequency = "weekly" | "monthly";

export interface ExpenseCreate {
  name: string;
  category: ExpenseCategory;
  amount: number;
  frequency: ExpenseFrequency;
  is_estimated: boolean;
}

export interface ExpenseUpdate {
  name?: string;
  category?: ExpenseCategory;
  amount?: number;
  frequency?: ExpenseFrequency;
  is_estimated?: boolean;
}

export interface Expense extends ExpenseCreate {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface IncomeUpdate {
  monthly_take_home_salary_jpy: number;
}

export interface Income {
  monthly_take_home_salary_jpy: number;
}

export interface CategoryExpense {
  category: string;
  monthly_amount: number;
}

export interface ExpenseBreakdown {
  id: number;
  name: string;
  category: string;
  original_amount: number;
  frequency: string;
  monthly_amount: number;
  is_estimated: boolean;
}

export interface FinancialSummary {
  monthly_income: number;
  total_monthly_expenses: number;
  disposable_income: number;
  savings_rate: number;
  expenses_by_category: CategoryExpense[];
  expense_breakdown: ExpenseBreakdown[];
}