export interface SalaryCalculationRequest {
  annual_gross_salary: number
  age: number
  prefecture: string
}

export interface SalaryCalculationResponse {
  currency: string
  tax_year: number
  annual_gross_salary: number
  monthly_gross_salary: number
  deductions: Record<string, number>
  total_annual_deductions: number
  annual_take_home_salary: number
  monthly_take_home_salary: number
  estimated_monthly_savings_before_expenses: number
  assumptions: string[]
}
