from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.expense import Expense
from app.models.user import User
from app.routers.auth import CurrentUser
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseResponse,
    ExpenseUpdate,
    IncomeResponse,
    IncomeUpdate,
)
from app.services.expense_service import calculate_financial_summary


router = APIRouter(
    prefix="/finance",
    tags=["Personal Financial Overview"],
)


@router.get("/expenses", response_model=list[ExpenseResponse])
def get_expenses(
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    return (
        db.query(Expense)
        .filter(Expense.user_id == current_user.id)
        .order_by(Expense.created_at.desc())
        .all()
    )


@router.post(
    "/expenses",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_expense(
    expense_data: ExpenseCreate,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    expense = Expense(
        user_id=current_user.id,
        **expense_data.model_dump(),
    )

    db.add(expense)
    db.commit()
    db.refresh(expense)

    return expense


@router.put("/expenses/{expense_id}", response_model=ExpenseResponse)
def update_expense(
    expense_id: int,
    expense_data: ExpenseUpdate,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    expense = (
        db.query(Expense)
        .filter(
            Expense.id == expense_id,
            Expense.user_id == current_user.id,
        )
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found.",
        )

    updates = expense_data.model_dump(exclude_unset=True, exclude_none=True)

    for field, value in updates.items():
        setattr(expense, field, value)

    db.commit()
    db.refresh(expense)

    return expense


@router.delete("/expenses/{expense_id}")
def delete_expense(
    expense_id: int,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    expense = (
        db.query(Expense)
        .filter(
            Expense.id == expense_id,
            Expense.user_id == current_user.id,
        )
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found.",
        )

    db.delete(expense)
    db.commit()

    return {"message": "Expense deleted successfully."}


@router.put("/income", response_model=IncomeResponse)
def update_income(
    income_data: IncomeUpdate,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == current_user.id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    user.monthly_take_home_salary_jpy = (
        income_data.monthly_take_home_salary_jpy
    )

    db.commit()
    db.refresh(user)

    return {
        "monthly_take_home_salary_jpy": user.monthly_take_home_salary_jpy
    }


@router.get("/summary")
def get_financial_summary(
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == current_user.id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    expenses = (
        db.query(Expense)
        .filter(Expense.user_id == current_user.id)
        .all()
    )

    return calculate_financial_summary(
        user.monthly_take_home_salary_jpy,
        expenses,
    )


@router.get("/income", response_model=IncomeResponse)
def get_income(
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == current_user.id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    return {
        "monthly_take_home_salary_jpy": user.monthly_take_home_salary_jpy
    }
