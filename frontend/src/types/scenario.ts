export interface MonthlyExpenses {
  rent: number
  food: number
  utilities: number
  transport_communication: number
  miscellaneous: number
}

export interface ScenarioInput {
  name: string
  annual_gross_salary: number
  age: number
  prefecture: string
  city: string
  monthly_expenses: MonthlyExpenses
}

export interface Scenario extends ScenarioInput {
  id: number
  user_id: number
  created_at: string
  updated_at: string
}

export interface ScenarioAnalysis {
  scenario_id: number
  scenario_name: string
  city: string
  prefecture: string
  currency: string
  annual_gross_salary: number
  monthly_gross_salary: number
  annual_take_home_salary: number
  monthly_take_home_salary: number
  monthly_expenses: MonthlyExpenses
  total_monthly_expenses: number
  monthly_disposable_income: number
  annual_projected_savings: number
  income_spent_percentage: number
  deductions: Record<string, number>
  total_annual_deductions: number
  assumptions: string[]
}