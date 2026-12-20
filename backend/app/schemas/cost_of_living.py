from pydantic import BaseModel


class MonthlyExpenses(BaseModel):
    rent: int
    food: int
    utilities: int
    transport_communication: int
    miscellaneous: int


class CityCostResponse(BaseModel):
    city: str
    area: str
    monthly_expenses: MonthlyExpenses
    rent_data_year: int
    living_expense_data_year: int
