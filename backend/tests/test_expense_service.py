from types import SimpleNamespace

from app.services.expense_service import (
    get_monthly_amount,
    calculate_financial_summary,
)


def test_weekly_expense_conversion():
    assert get_monthly_amount(10000, "weekly") == 43333.33


def test_monthly_expense_conversion():
    assert get_monthly_amount(25000, "monthly") == 25000.00


def test_financial_summary():
    expenses = [
        SimpleNamespace(
            id=1,
            name="Rent",
            category="rent",
            amount=20000,
            frequency="monthly",
            is_estimated=False,
        ),
        SimpleNamespace(
            id=2,
            name="Food",
            category="food",
            amount=5000,
            frequency="weekly",
            is_estimated=True,
        ),
    ]

    result = calculate_financial_summary(100000, expenses)

    assert result["monthly_income"] == 100000
    assert result["total_monthly_expenses"] == 41666.67
    assert result["disposable_income"] == 58333.33
    assert result["savings_rate"] == 58.33
    assert len(result["expenses_by_category"]) == 2


def test_zero_income_savings_rate():
    result = calculate_financial_summary(0, [])

    assert result["disposable_income"] == 0
    assert result["savings_rate"] == 0