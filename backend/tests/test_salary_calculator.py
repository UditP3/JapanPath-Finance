import pytest

from app.services.salary_calculator import (
    HEALTH_INSURANCE_RATES,
    calculate_employment_income,
    calculate_national_income_tax,
    calculate_salary,
)

from app.services.salary_calculator import (
    get_standard_monthly_remuneration,
    get_standard_monthly_pension_remuneration,
    calculate_employee_pension,
)

def test_standard_remuneration_bracket():
    assert get_standard_monthly_remuneration(416_667) == 410_000


def test_pension_remuneration_lower_bracket():
    assert get_standard_monthly_pension_remuneration(50_000) == 88_000


def test_pension_remuneration_boundary():
    assert get_standard_monthly_pension_remuneration(92_999) == 88_000
    assert get_standard_monthly_pension_remuneration(93_000) == 98_000


def test_pension_remuneration_upper_bracket():
    assert get_standard_monthly_pension_remuneration(700_000) == 650_000


def test_health_and_pension_brackets_are_separate():
    monthly_salary = 60_000

    health = get_standard_monthly_remuneration(monthly_salary)
    pension = get_standard_monthly_pension_remuneration(monthly_salary)

    assert health == 58_000
    assert pension == 88_000


def test_standard_remuneration_boundary():
    assert get_standard_monthly_remuneration(425_000) == 440_000


def test_employee_pension_calculation():
    assert calculate_employee_pension(410_000) == 450_180


def test_employee_pension_ceiling():
    assert calculate_employee_pension(1_390_000) == 713_700

def test_employment_income_for_five_million_salary():
    result = calculate_employment_income(5_000_000)

    assert result == 3_560_000


def test_employment_income_for_low_salary():
    result = calculate_employment_income(700_000)

    assert result == 0


def test_employment_income_for_high_salary():
    result = calculate_employment_income(10_000_000)

    assert result == 8_050_000


def test_national_income_tax_for_zero_taxable_income():
    result = calculate_national_income_tax(0)

    assert result == 0


def test_national_income_tax_for_five_million_salary_case():
    # This is the taxable income produced by our current
    # 5-million-yen Tokyo example.
    result = calculate_national_income_tax(2_145_000)

    assert result == 119_400



def test_tokyo_salary_calculation():
    result = calculate_salary(
        annual_gross_salary=5_000_000,
        age=25,
        prefecture="Tokyo"
    )

    assert result["annual_gross_salary"] == 5_000_000

    assert result["deductions"]["health_insurance"] == 247_968
    assert result["deductions"]["employees_pension"] == 450_180
    assert result["deductions"]["employment_insurance"] == 25_000

    assert result["deductions"]["national_income_tax"] == 120_500
    assert result["deductions"]["resident_tax"] == 245_600

    assert result["total_annual_deductions"] == 1_089_248
    assert result["annual_take_home_salary"] == 3_910_752
    assert result["monthly_take_home_salary"] == 325_896


def test_care_insurance_applies_from_age_40():
    under_40 = calculate_salary(5_000_000, 39, "Tokyo")
    age_40 = calculate_salary(5_000_000, 40, "Tokyo")

    difference = (
        age_40["deductions"]["health_insurance"]
        - under_40["deductions"]["health_insurance"]
    )

    assert difference == 39_852


def test_care_insurance_does_not_apply_at_age_65():
    age_64 = calculate_salary(5_000_000, 64, "Tokyo")
    age_65 = calculate_salary(5_000_000, 65, "Tokyo")

    assert (
        age_64["deductions"]["health_insurance"]
        > age_65["deductions"]["health_insurance"]
    )


def test_invalid_age_is_rejected():
    with pytest.raises(ValueError):
        calculate_salary(5_000_000, 17, "Tokyo")


def test_invalid_prefecture_is_rejected():
    with pytest.raises(ValueError):
        calculate_salary(5_000_000, 25, "Atlantis")


def test_all_47_prefectures_are_available():
    assert len(HEALTH_INSURANCE_RATES) == 47
