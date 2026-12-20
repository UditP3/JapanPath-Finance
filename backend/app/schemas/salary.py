from pydantic import BaseModel, Field

from app.services.salary_calculator import HEALTH_INSURANCE_RATES


class SalaryCalculationRequest(BaseModel):
    annual_gross_salary: int = Field(
        gt=0,
        le=100_000_000,
        description="Annual gross salary in Japanese yen."
    )

    age: int = Field(
        ge=18,
        le=74
    )

    prefecture: str = Field(
        description="Japanese prefecture."
    )

    @classmethod
    def validate_prefecture(cls, value: str) -> str:
        return value


class SalaryCalculationResponse(BaseModel):
    currency: str
    tax_year: int
    annual_gross_salary: int
    monthly_gross_salary: int
    deductions: dict[str, int]
    total_annual_deductions: int
    annual_take_home_salary: int
    monthly_take_home_salary: int
    estimated_monthly_savings_before_expenses: int
    assumptions: list[str]
