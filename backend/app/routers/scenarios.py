from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.scenario import Scenario
from app.routers.auth import CurrentUser
from app.services.scenario_calculator import calculate_scenario_finances
from app.schemas.scenario_calculation import ScenarioCalculationResponse
from app.schemas.scenario import (
    ScenarioCreate,
    ScenarioResponse,
    ScenarioUpdate,
)


router = APIRouter(
    prefix="/scenarios",
    tags=["Financial Scenarios"],
)

DbSession = Annotated[Session, Depends(get_db)]


@router.post(
    "/",
    response_model=ScenarioResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_scenario(
    scenario_data: ScenarioCreate,
    db: DbSession,
    current_user: CurrentUser,
):
    new_scenario = Scenario(
        user_id=current_user.id,
        name=scenario_data.name,
        annual_gross_salary=scenario_data.annual_gross_salary,
        age=scenario_data.age,
        prefecture=scenario_data.prefecture,
        city=scenario_data.city,
        monthly_expenses=scenario_data.monthly_expenses.model_dump(),
    )

    db.add(new_scenario)
    db.commit()
    db.refresh(new_scenario)

    return new_scenario


@router.get(
    "/",
    response_model=list[ScenarioResponse],
)
def get_scenarios(
    db: DbSession,
    current_user: CurrentUser,
):
    statement = (
        select(Scenario)
        .where(Scenario.user_id == current_user.id)
        .order_by(Scenario.created_at.desc())
    )

    return db.scalars(statement).all()


@router.get(
    "/{scenario_id}",
    response_model=ScenarioResponse,
)
def get_scenario(
    scenario_id: int,
    db: DbSession,
    current_user: CurrentUser,
):
    scenario = db.scalar(
        select(Scenario).where(
            Scenario.id == scenario_id,
            Scenario.user_id == current_user.id,
        )
    )

    if scenario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scenario not found.",
        )

    return scenario


@router.put(
    "/{scenario_id}",
    response_model=ScenarioResponse,
)
def update_scenario(
    scenario_id: int,
    scenario_data: ScenarioUpdate,
    db: DbSession,
    current_user: CurrentUser,
):
    scenario = db.scalar(
        select(Scenario).where(
            Scenario.id == scenario_id,
            Scenario.user_id == current_user.id,
        )
    )

    if scenario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scenario not found.",
        )

    scenario.name = scenario_data.name
    scenario.annual_gross_salary = scenario_data.annual_gross_salary
    scenario.age = scenario_data.age
    scenario.prefecture = scenario_data.prefecture
    scenario.city = scenario_data.city
    scenario.monthly_expenses = (
        scenario_data.monthly_expenses.model_dump()
    )

    db.commit()
    db.refresh(scenario)

    return scenario


@router.delete(
    "/{scenario_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_scenario(
    scenario_id: int,
    db: DbSession,
    current_user: CurrentUser,
):
    scenario = db.scalar(
        select(Scenario).where(
            Scenario.id == scenario_id,
            Scenario.user_id == current_user.id,
        )
    )

    if scenario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scenario not found.",
        )

    db.delete(scenario)
    db.commit()

    return None

@router.get(
    "/{scenario_id}/analysis",
    response_model=ScenarioCalculationResponse,
)
def calculate_saved_scenario(
    scenario_id: int,
    db: DbSession,
    current_user: CurrentUser,
):
    scenario = db.scalar(
        select(Scenario).where(
            Scenario.id == scenario_id,
            Scenario.user_id == current_user.id,
        )
    )

    if scenario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Scenario not found.",
        )

    return calculate_scenario_finances(scenario)