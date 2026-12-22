from datetime import date
from pydantic import BaseModel, Field


class ExchangeRateResponse(BaseModel):
    base_currency: str
    target_currency: str
    exchange_rate: float = Field(gt=0)
    rate_date: date | None
    provider: str
