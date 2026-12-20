from app.models.scenario import Scenario

from app.services.scenario_calculator import calculate_scenario_finances


def create_test_scenario(
    monthly_expenses=None,
    salary=5_000_000,
):
    if monthly_expenses is None:
        monthly_expenses = {
            "rent": 79_592,
            "food": 44_659,
            "utilities": 13_333,
            "transport_communication": 19_190,
            "miscellaneous": 10_000,
        }

    return Scenario(
        id=1,
        name="Tokyo Test Scenario",
        city="Tokyo",
        prefecture="Tokyo",
        annual_gross_salary=salary,
        age=25,
        monthly_expenses=monthly_expenses,
    )


def test_scenario_calculation():
    scenario = create_test_scenario()

    result = calculate_scenario_finances(scenario)

    assert result["monthly_take_home_salary"] == 325_896
    assert result["total_monthly_expenses"] == 166_774
    assert result["monthly_disposable_income"] == 159_122
    assert result["annual_projected_savings"] == 1_909_464
    assert result["income_spent_percentage"] == 51.17


def test_negative_disposable_income():
    expenses = {
        "rent": 200_000,
        "food": 100_000,
        "utilities": 30_000,
        "transport_communication": 30_000,
        "miscellaneous": 20_000,
    }

    scenario = create_test_scenario(monthly_expenses=expenses)

    result = calculate_scenario_finances(scenario)

    assert result["monthly_disposable_income"] < 0
    assert result["annual_projected_savings"] < 0


def test_zero_miscellaneous_expenses():
    expenses = {
        "rent": 79_592,
        "food": 44_659,
        "utilities": 13_333,
        "transport_communication": 19_190,
        "miscellaneous": 0,
    }

    scenario = create_test_scenario(monthly_expenses=expenses)

    result = calculate_scenario_finances(scenario)

    assert result["total_monthly_expenses"] == 156_774


def test_annual_savings_calculation():
    scenario = create_test_scenario()

    result = calculate_scenario_finances(scenario)

    expected = result["monthly_disposable_income"] * 12

    assert result["annual_projected_savings"] == expected


def test_income_spent_percentage():
    scenario = create_test_scenario()

    result = calculate_scenario_finances(scenario)

    expected = round(
        (
            result["total_monthly_expenses"]
            / result["monthly_take_home_salary"]
        ) * 100,
        2,
    )

    assert result["income_spent_percentage"] == expected
