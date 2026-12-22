from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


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
