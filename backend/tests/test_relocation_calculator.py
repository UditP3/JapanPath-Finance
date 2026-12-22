import pytest

from app.services.relocation_calculator import calculate_relocation_finances


def test_basic_relocation_calculation():
    result = calculate_relocation_finances(
        current_savings=500000,
        exchange_rate=0.60,
        initial_relocation_costs_jpy=500000,
        monthly_living_expenses_jpy=180000,
        monthly_take_home_salary_jpy=300000,
    )

    assert result["savings_in_jpy"] == 300000
    assert result["initial_relocation_costs_home_currency"] == pytest.approx(833333.33)
    assert result["remaining_savings_jpy"] == -200000
    assert result["remaining_savings_home_currency"] == pytest.approx(-333333.33)
    assert result["monthly_surplus_or_deficit_jpy"] == 120000
    assert result["financial_buffer_months"] == 0


def test_positive_remaining_savings():
    result = calculate_relocation_finances(
        current_savings=1000000,
        exchange_rate=0.60,
        initial_relocation_costs_jpy=300000,
        monthly_living_expenses_jpy=150000,
        monthly_take_home_salary_jpy=280000,
    )

    assert result["savings_in_jpy"] == 600000
    assert result["remaining_savings_jpy"] == 300000
    assert result["financial_buffer_months"] == 2


def test_zero_relocation_costs():
    result = calculate_relocation_finances(
        current_savings=500000,
        exchange_rate=0.60,
        initial_relocation_costs_jpy=0,
        monthly_living_expenses_jpy=150000,
        monthly_take_home_salary_jpy=250000,
    )

    assert result["remaining_savings_jpy"] == 300000
    assert result["financial_buffer_months"] == 2


def test_negative_monthly_surplus():
    result = calculate_relocation_finances(
        current_savings=500000,
        exchange_rate=0.60,
        initial_relocation_costs_jpy=100000,
        monthly_living_expenses_jpy=200000,
        monthly_take_home_salary_jpy=150000,
    )

    assert result["monthly_surplus_or_deficit_jpy"] == -50000


def test_invalid_exchange_rate():
    with pytest.raises(ValueError):
        calculate_relocation_finances(
            current_savings=500000,
            exchange_rate=0,
            initial_relocation_costs_jpy=100000,
            monthly_living_expenses_jpy=150000,
            monthly_take_home_salary_jpy=250000,
        )


def test_invalid_monthly_expenses():
    with pytest.raises(ValueError):
        calculate_relocation_finances(
            current_savings=500000,
            exchange_rate=0.60,
            initial_relocation_costs_jpy=100000,
            monthly_living_expenses_jpy=0,
            monthly_take_home_salary_jpy=250000,
        )
