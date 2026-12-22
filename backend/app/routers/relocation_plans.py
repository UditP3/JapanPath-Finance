from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.relocation import RelocationPlan
from app.routers.auth import CurrentUser
from app.schemas.relocation import RelocationCalculationResponse
from app.services.currency_service import get_exchange_rate
from app.services.relocation_calculator import calculate_relocation_finances
from app.schemas.relocation_plan import (
    RelocationPlanCreate,
    RelocationPlanUpdate,
    RelocationPlanResponse,
)


router = APIRouter(
    prefix="/relocation/plans",
    tags=["Saved Relocation Plans"],
)


@router.post(
    "/",
    response_model=RelocationPlanResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_relocation_plan(
    plan_data: RelocationPlanCreate,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    plan = RelocationPlan(
        user_id=current_user.id,
        **plan_data.model_dump(),
    )

    db.add(plan)
    db.commit()
    db.refresh(plan)

    return plan


@router.get("/", response_model=list[RelocationPlanResponse])
def get_relocation_plans(
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    statement = (
        select(RelocationPlan)
        .where(RelocationPlan.user_id == current_user.id)
        .order_by(RelocationPlan.created_at.desc())
    )

    return db.scalars(statement).all()


@router.get("/{plan_id}", response_model=RelocationPlanResponse)
def get_relocation_plan(
    plan_id: int,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    statement = select(RelocationPlan).where(
        RelocationPlan.id == plan_id,
        RelocationPlan.user_id == current_user.id,
    )

    plan = db.scalar(statement)

    if not plan:
        raise HTTPException(status_code=404, detail="Relocation plan not found.")

    return plan


@router.put("/{plan_id}", response_model=RelocationPlanResponse)
def update_relocation_plan(
    plan_id: int,
    plan_data: RelocationPlanUpdate,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    statement = select(RelocationPlan).where(
        RelocationPlan.id == plan_id,
        RelocationPlan.user_id == current_user.id,
    )

    plan = db.scalar(statement)

    if not plan:
        raise HTTPException(status_code=404, detail="Relocation plan not found.")

    for field, value in plan_data.model_dump().items():
        setattr(plan, field, value)

    db.commit()
    db.refresh(plan)

    return plan


@router.delete("/{plan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_relocation_plan(
    plan_id: int,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    statement = select(RelocationPlan).where(
        RelocationPlan.id == plan_id,
        RelocationPlan.user_id == current_user.id,
    )

    plan = db.scalar(statement)

    if not plan:
        raise HTTPException(status_code=404, detail="Relocation plan not found.")

    db.delete(plan)
    db.commit()


@router.get(
    "/{plan_id}/analysis",
    response_model=RelocationCalculationResponse,
)
async def analyse_relocation_plan(
    plan_id: int,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    statement = select(RelocationPlan).where(
        RelocationPlan.id == plan_id,
        RelocationPlan.user_id == current_user.id,
    )

    plan = db.scalar(statement)

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Relocation plan not found.",
        )

    try:
        rate_data = await get_exchange_rate(
            plan.home_currency,
            "JPY",
        )

        calculation = calculate_relocation_finances(
            current_savings=plan.current_savings,
            exchange_rate=rate_data["exchange_rate"],
            initial_relocation_costs_jpy=plan.initial_relocation_costs_jpy,
            monthly_living_expenses_jpy=plan.monthly_living_expenses_jpy,
            monthly_take_home_salary_jpy=plan.monthly_take_home_salary_jpy,
        )

        return {
            "home_currency": plan.home_currency,
            "destination_currency": "JPY",
            "current_savings": plan.current_savings,
            "exchange_rate": rate_data["exchange_rate"],
            "rate_date": rate_data["rate_date"],
            "savings_in_jpy": calculation["savings_in_jpy"],
            "initial_relocation_costs_jpy": plan.initial_relocation_costs_jpy,
            "initial_relocation_costs_home_currency": calculation[
                "initial_relocation_costs_home_currency"
            ],
            "remaining_savings_jpy": calculation["remaining_savings_jpy"],
            "remaining_savings_home_currency": calculation[
                "remaining_savings_home_currency"
            ],
            "monthly_living_expenses_jpy": plan.monthly_living_expenses_jpy,
            "monthly_take_home_salary_jpy": plan.monthly_take_home_salary_jpy,
            "monthly_surplus_or_deficit_jpy": calculation[
                "monthly_surplus_or_deficit_jpy"
            ],
            "financial_buffer_months": calculation["financial_buffer_months"],
            "provider": rate_data["provider"],
            "assumptions": [
                "The exchange rate is a reference rate from Frankfurter.",
                "Actual bank and money-transfer rates may differ.",
                "Monthly living expenses are based on the saved relocation plan.",
                "The financial buffer assumes no income and measures how long remaining savings can cover living expenses.",
                "Relocation costs are treated as one-time expenses.",
            ],
        }

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
