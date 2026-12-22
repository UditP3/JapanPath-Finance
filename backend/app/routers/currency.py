import re

from fastapi import APIRouter, HTTPException, Query

from app.schemas.currency import ExchangeRateResponse
from app.services.currency_service import get_exchange_rate


router = APIRouter(prefix="/currency", tags=["Currency"])


@router.get("/rate", response_model=ExchangeRateResponse)
async def exchange_rate(
    base_currency: str = Query(..., min_length=3, max_length=3),
    target_currency: str = Query(default="JPY", min_length=3, max_length=3),
):
    if not re.fullmatch(r"[A-Za-z]{3}", base_currency):
        raise HTTPException(status_code=400, detail="Invalid base currency code.")

    if not re.fullmatch(r"[A-Za-z]{3}", target_currency):
        raise HTTPException(status_code=400, detail="Invalid target currency code.")

    try:
        return await get_exchange_rate(base_currency, target_currency)

    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
