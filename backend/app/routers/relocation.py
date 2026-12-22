from fastapi import APIRouter, HTTPException

from app.schemas.relocation import (
    RelocationCalculationRequest,
    RelocationCalculationResponse,
)
from app.services.currency_service import get_exchange_rate
from app.services.relocation_calculator import calculate_relocation_finances


router = APIRouter(prefix="/relocation", tags=["Relocation Planning"])


@router.post(
    "/calculate",
    response_model=RelocationCalculationResponse,
)
async def calculate_relocation(
    request: RelocationCalculationRequest,
):
    try:
        rate_data = await get_exchange_rate(request.home_currency, "JPY")

        calculation = calculate_relocation_finances(
            current_savings=request.current_savings,
            exchange_rate=rate_data["exchange_rate"],
            initial_relocation_costs_jpy=request.initial_relocation_costs_jpy,
            monthly_living_expenses_jpy=request.monthly_living_expenses_jpy,
            monthly_take_home_salary_jpy=request.monthly_take_home_salary_jpy,
        )

        return {
            "home_currency": request.home_currency,
            "destination_currency": "JPY",
            "current_savings": request.current_savings,
            "exchange_rate": rate_data["exchange_rate"],
            "rate_date": rate_data["rate_date"],
            "savings_in_jpy": calculation["savings_in_jpy"],
            "initial_relocation_costs_jpy": request.initial_relocation_costs_jpy,
            "initial_relocation_costs_home_currency": calculation[
                "initial_relocation_costs_home_currency"
            ],
            "remaining_savings_jpy": calculation["remaining_savings_jpy"],
            "remaining_savings_home_currency": calculation[
                "remaining_savings_home_currency"
            ],
            "monthly_living_expenses_jpy": request.monthly_living_expenses_jpy,
            "monthly_take_home_salary_jpy": request.monthly_take_home_salary_jpy,
            "monthly_surplus_or_deficit_jpy": calculation[
                "monthly_surplus_or_deficit_jpy"
            ],
            "financial_buffer_months": calculation["financial_buffer_months"],
            "provider": rate_data["provider"],
            "assumptions": [
                "The exchange rate is a reference rate from Frankfurter.",
                "Actual bank and money-transfer rates may differ.",
                "Monthly living expenses are supplied by the user interface using Module 2 estimates by default, or manually overridden.",
                "The financial buffer assumes no income and measures how long remaining savings can cover living expenses.",
                "Relocation costs are treated as one-time expenses.",
                "Taxes and social insurance are not recalculated here; use the salary calculator for take-home salary estimates.",
            ],
        }

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
