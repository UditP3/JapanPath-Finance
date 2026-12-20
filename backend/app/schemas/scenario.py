from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MonthlyExpenses(BaseModel):
    rent: int = Field(ge=0)
    food: int = Field(ge=0)
    utilities: int = Field(ge=0)
    transport_communication: int = Field(ge=0)
    miscellaneous: int = Field(ge=0)


class ScenarioCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    annual_gross_salary: int = Field(gt=0, le=100_000_000)
    age: int = Field(ge=18, le=74)
    prefecture: str = Field(min_length=1, max_length=50)
    city: str = Field(min_length=1, max_length=50)
    monthly_expenses: MonthlyExpenses


class ScenarioUpdate(ScenarioCreate):
    pass


class ScenarioResponse(ScenarioCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
