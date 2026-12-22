from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


ExpenseCategory = Literal[
    "rent",
    "food",
    "utilities",
    "transport",
    "communication",
    "healthcare",
    "entertainment",
    "shopping",
    "other",
]

ExpenseFrequency = Literal["weekly", "monthly"]


class ExpenseCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    category: ExpenseCategory
    amount: float = Field(gt=0, le=100_000_000)
    frequency: ExpenseFrequency
    is_estimated: bool = False


class ExpenseUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    category: ExpenseCategory | None = None
    amount: float | None = Field(default=None, gt=0, le=100_000_000)
    frequency: ExpenseFrequency | None = None
    is_estimated: bool | None = None


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    category: str
    amount: float
    frequency: str
    is_estimated: bool
    created_at: datetime
    updated_at: datetime


class IncomeUpdate(BaseModel):
    monthly_take_home_salary_jpy: float = Field(
        ge=0,
        le=100_000_000,
    )


class IncomeResponse(BaseModel):
    monthly_take_home_salary_jpy: float
