export interface MonthlyExpenses {
  rent: number
  food: number
  utilities: number
  transport_communication: number
  miscellaneous: number
}

export interface CityCost {
  city: string
  area: string
  monthly_expenses: MonthlyExpenses
  rent_data_year: number
  living_expense_data_year: number
}
