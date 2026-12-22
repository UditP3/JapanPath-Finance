from datetime import date
from typing import Literal
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict, Field


HomeCurrency = Literal["INR", "CNY", "USD", "IDR", "EUR"]

class RelocationPlanCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    home_currency: HomeCurrency

    current_savings: float = Field(ge=0)
    initial_relocation_costs_jpy: float = Field(ge=0)
    monthly_living_expenses_jpy: float = Field(gt=0)
    monthly_take_home_salary_jpy: float = Field(ge=0)


class RelocationPlanUpdate(RelocationPlanCreate):
    pass


class RelocationPlanResponse(RelocationPlanCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime


class RelocationCalculationRequest(BaseModel):
    home_currency: HomeCurrency

    current_savings: float = Field(ge=0, description="Current savings in home currency.")

    initial_relocation_costs_jpy: float = Field(
        ge=0,
        description="Total one-time relocation costs in JPY."
    )

    monthly_living_expenses_jpy: float = Field(
        gt=0,
        description="Estimated monthly expenses in Japan, sourced from Module 2 or manually overridden."
    )

    monthly_take_home_salary_jpy: float = Field(
        default=0,
        ge=0,
        description="Expected monthly take-home salary in Japan."
    )


class RelocationCalculationResponse(BaseModel):
    home_currency: str
    destination_currency: str

    current_savings: float
    exchange_rate: float
    rate_date: date | None
    savings_in_jpy: float

    initial_relocation_costs_jpy: float
    initial_relocation_costs_home_currency: float

    remaining_savings_jpy: float
    remaining_savings_home_currency: float

    monthly_living_expenses_jpy: float
    monthly_take_home_salary_jpy: float
    monthly_surplus_or_deficit_jpy: float

    financial_buffer_months: float
    provider: str
    assumptions: list[str]
