def calculate_relocation_finances(
    current_savings: float,
    exchange_rate: float,
    initial_relocation_costs_jpy: float,
    monthly_living_expenses_jpy: float,
    monthly_take_home_salary_jpy: float,
) -> dict:
    """
    Calculate the financial position after relocating to Japan.

    exchange_rate represents how many JPY one unit of home currency buys.
    """

    if exchange_rate <= 0:
        raise ValueError("Exchange rate must be greater than zero.")

    if monthly_living_expenses_jpy <= 0:
        raise ValueError("Monthly living expenses must be greater than zero.")

    savings_in_jpy = current_savings * exchange_rate

    relocation_costs_home_currency = (
        initial_relocation_costs_jpy / exchange_rate
    )

    remaining_savings_jpy = (
        savings_in_jpy - initial_relocation_costs_jpy
    )

    remaining_savings_home_currency = (
        remaining_savings_jpy / exchange_rate
    )

    monthly_surplus_or_deficit = (
        monthly_take_home_salary_jpy - monthly_living_expenses_jpy
    )

    financial_buffer_months = (
        max(remaining_savings_jpy, 0) / monthly_living_expenses_jpy
    )

    return {
        "savings_in_jpy": round(savings_in_jpy, 2),
        "initial_relocation_costs_home_currency": round(
            relocation_costs_home_currency, 2
        ),
        "remaining_savings_jpy": round(remaining_savings_jpy, 2),
        "remaining_savings_home_currency": round(
            remaining_savings_home_currency, 2
        ),
        "monthly_surplus_or_deficit_jpy": round(
            monthly_surplus_or_deficit, 2
        ),
        "financial_buffer_months": round(financial_buffer_months, 2),
    }
