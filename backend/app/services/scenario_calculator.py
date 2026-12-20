from app.models.scenario import Scenario
from app.services.salary_calculator import calculate_salary


def calculate_scenario_finances(scenario: Scenario) -> dict:
    """
    Calculate the financial outlook for a saved scenario.
    """

    salary_result = calculate_salary(
        annual_gross_salary=scenario.annual_gross_salary,
        age=scenario.age,
        prefecture=scenario.prefecture,
    )

    expenses = scenario.monthly_expenses

    total_monthly_expenses = sum(expenses.values())

    monthly_take_home = salary_result["monthly_take_home_salary"]

    monthly_disposable_income = (
        monthly_take_home - total_monthly_expenses
    )

    annual_projected_savings = monthly_disposable_income * 12

    if monthly_take_home > 0:
        income_spent_percentage = round(
            (total_monthly_expenses / monthly_take_home) * 100,
            2,
        )
    else:
        income_spent_percentage = 0

    return {
        "scenario_id": scenario.id,
        "scenario_name": scenario.name,
        "city": scenario.city,
        "prefecture": scenario.prefecture,
        "currency": "JPY",
        "annual_gross_salary": scenario.annual_gross_salary,
        "monthly_gross_salary": salary_result["monthly_gross_salary"],
        "annual_take_home_salary": salary_result[
            "annual_take_home_salary"
        ],
        "monthly_take_home_salary": monthly_take_home,
        "monthly_expenses": expenses,
        "total_monthly_expenses": total_monthly_expenses,
        "monthly_disposable_income": monthly_disposable_income,
        "annual_projected_savings": annual_projected_savings,
        "income_spent_percentage": income_spent_percentage,
        "deductions": salary_result["deductions"],
        "total_annual_deductions": salary_result[
            "total_annual_deductions"
        ],
        "assumptions": salary_result["assumptions"] + [
            "Monthly expenses are assumed to remain constant throughout the year.",
            "Annual projected savings assume the same monthly disposable income for 12 months.",
            "A negative disposable income indicates a monthly budget shortfall.",
        ],
    }
