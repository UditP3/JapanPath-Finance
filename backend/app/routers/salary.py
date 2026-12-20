from fastapi import APIRouter, HTTPException

from app.schemas.salary import (
    SalaryCalculationRequest,
    SalaryCalculationResponse
)

from app.services.salary_calculator import (
    HEALTH_INSURANCE_RATES,
    calculate_salary
)


router = APIRouter(prefix="/salary", tags=["Salary Calculator"])


@router.post(
    "/calculate",
    response_model=SalaryCalculationResponse
)
def calculate_salary_endpoint(
    request: SalaryCalculationRequest
):
    if request.prefecture not in HEALTH_INSURANCE_RATES:
        raise HTTPException(
            status_code=400,
            detail="Please select a valid Japanese prefecture."
        )

    try:
        result = calculate_salary(
            annual_gross_salary=request.annual_gross_salary,
            age=request.age,
            prefecture=request.prefecture
        )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
