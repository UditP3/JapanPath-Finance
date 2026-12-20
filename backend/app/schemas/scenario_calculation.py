from pydantic import BaseModel


class ScenarioCalculationResponse(BaseModel):
    scenario_id: int
    scenario_name: str
    city: str
    prefecture: str
    currency: str

    annual_gross_salary: int
    monthly_gross_salary: int
    annual_take_home_salary: int
    monthly_take_home_salary: int

    monthly_expenses: dict[str, int]
    total_monthly_expenses: int
    monthly_disposable_income: int
    annual_projected_savings: int
    income_spent_percentage: float

    deductions: dict[str, int]
    total_annual_deductions: int

    assumptions: list[str]
