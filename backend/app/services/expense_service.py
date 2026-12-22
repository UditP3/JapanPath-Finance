from collections import defaultdict
from collections.abc import Sequence
from typing import Any


def get_monthly_amount(amount: float, frequency: str) -> float:
    """Convert an expense into its monthly equivalent."""

    if frequency == "weekly":
        return round(amount * 52 / 12, 2)

    if frequency == "monthly":
        return round(amount, 2)

    raise ValueError("Unsupported expense frequency.")


def calculate_financial_summary(
    monthly_income: float,
    expenses: Sequence[Any],
) -> dict:
    """Calculate monthly income, expenses, disposable income and savings rate."""

    category_totals = defaultdict(float)
    total_expenses = 0.0
    expense_breakdown = []

    for expense in expenses:
        monthly_amount = get_monthly_amount(
            expense.amount,
            expense.frequency,
        )

        total_expenses += monthly_amount
        category_totals[expense.category] += monthly_amount

        expense_breakdown.append({
            "id": expense.id,
            "name": expense.name,
            "category": expense.category,
            "original_amount": expense.amount,
            "frequency": expense.frequency,
            "monthly_amount": round(monthly_amount, 2),
            "is_estimated": expense.is_estimated,
        })

    total_expenses = round(total_expenses, 2)
    disposable_income = round(monthly_income - total_expenses, 2)

    savings_rate = (
        round((disposable_income / monthly_income) * 100, 2)
        if monthly_income > 0
        else 0.0
    )

    return {
        "monthly_income": round(monthly_income, 2),
        "total_monthly_expenses": total_expenses,
        "disposable_income": disposable_income,
        "savings_rate": savings_rate,
        "expenses_by_category": [
            {
                "category": category,
                "monthly_amount": round(amount, 2),
            }
            for category, amount in sorted(category_totals.items())
        ],
        "expense_breakdown": expense_breakdown,
    }
