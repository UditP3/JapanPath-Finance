from math import floor


# FY2026 Kyokai Kenpo health insurance rates.
# These are total employer + employee rates.
HEALTH_INSURANCE_RATES = {
    "Hokkaido": 0.1028,
    "Aomori": 0.0985,
    "Iwate": 0.0951,
    "Miyagi": 0.1010,
    "Akita": 0.1001,
    "Yamagata": 0.0975,
    "Fukushima": 0.0950,
    "Ibaraki": 0.0952,
    "Tochigi": 0.0982,
    "Gunma": 0.0968,
    "Saitama": 0.0967,
    "Chiba": 0.0973,
    "Tokyo": 0.0985,
    "Kanagawa": 0.0992,
    "Niigata": 0.0921,
    "Toyama": 0.0959,
    "Ishikawa": 0.0970,
    "Fukui": 0.0971,
    "Yamanashi": 0.0955,
    "Nagano": 0.0963,
    "Gifu": 0.0980,
    "Shizuoka": 0.0961,
    "Aichi": 0.0993,
    "Mie": 0.0977,
    "Shiga": 0.0988,
    "Kyoto": 0.0989,
    "Osaka": 0.1013,
    "Hyogo": 0.1012,
    "Nara": 0.0991,
    "Wakayama": 0.1006,
    "Tottori": 0.0986,
    "Shimane": 0.0994,
    "Okayama": 0.1005,
    "Hiroshima": 0.0978,
    "Yamaguchi": 0.1015,
    "Tokushima": 0.1024,
    "Kagawa": 0.1002,
    "Ehime": 0.0998,
    "Kochi": 0.1005,
    "Fukuoka": 0.1011,
    "Saga": 0.1055,
    "Nagasaki": 0.1006,
    "Kumamoto": 0.1008,
    "Oita": 0.1008,
    "Miyazaki": 0.0977,
    "Kagoshima": 0.1013,
    "Okinawa": 0.0944,
}


# Standard monthly remuneration:
# (upper monthly remuneration boundary, standard remuneration)
# Based on the 2026 health insurance remuneration table.

REMUNERATION_BRACKETS = [
    (63_000, 58_000),
    (73_000, 68_000),
    (83_000, 78_000),
    (93_000, 88_000),
    (101_000, 98_000),
    (107_000, 104_000),
    (114_000, 110_000),
    (122_000, 118_000),
    (130_000, 126_000),
    (138_000, 134_000),
    (146_000, 142_000),
    (155_000, 150_000),
    (165_000, 160_000),
    (175_000, 170_000),
    (185_000, 180_000),
    (195_000, 190_000),
    (210_000, 200_000),
    (230_000, 220_000),
    (250_000, 240_000),
    (270_000, 260_000),
    (290_000, 280_000),
    (310_000, 300_000),
    (330_000, 320_000),
    (350_000, 340_000),
    (370_000, 360_000),
    (395_000, 380_000),
    (425_000, 410_000),
    (455_000, 440_000),
    (485_000, 470_000),
    (515_000, 500_000),
    (545_000, 530_000),
    (575_000, 560_000),
    (605_000, 590_000),
    (635_000, 620_000),
    (665_000, 650_000),
    (695_000, 680_000),
    (730_000, 710_000),
    (770_000, 750_000),
    (810_000, 790_000),
    (855_000, 830_000),
    (905_000, 880_000),
    (955_000, 930_000),
    (1_005_000, 980_000),
    (1_055_000, 1_030_000),
    (1_115_000, 1_090_000),
    (1_175_000, 1_150_000),
    (1_235_000, 1_210_000),
    (1_295_000, 1_270_000),
    (1_355_000, 1_330_000),
    (float("inf"), 1_390_000),
]


def get_standard_monthly_remuneration(monthly_salary: float) -> int:
    """Map monthly salary to its standard remuneration bracket."""

    for upper_limit, standard_amount in REMUNERATION_BRACKETS:
        if monthly_salary < upper_limit:
            return standard_amount

    return 1_390_000


def get_standard_monthly_pension_remuneration(
    monthly_salary: float
) -> int:
    """Map monthly salary to the Employees' Pension remuneration grade."""

    pension_brackets = [
        (93_000, 88_000),
        (101_000, 98_000),
        (107_000, 104_000),
        (114_000, 110_000),
        (122_000, 118_000),
        (130_000, 126_000),
        (138_000, 134_000),
        (146_000, 142_000),
        (155_000, 150_000),
        (165_000, 160_000),
        (175_000, 170_000),
        (185_000, 180_000),
        (195_000, 190_000),
        (210_000, 200_000),
        (230_000, 220_000),
        (250_000, 240_000),
        (270_000, 260_000),
        (290_000, 280_000),
        (310_000, 300_000),
        (330_000, 320_000),
        (350_000, 340_000),
        (370_000, 360_000),
        (395_000, 380_000),
        (425_000, 410_000),
        (455_000, 440_000),
        (485_000, 470_000),
        (515_000, 500_000),
        (545_000, 530_000),
        (575_000, 560_000),
        (605_000, 590_000),
        (635_000, 620_000),
        (float("inf"), 650_000),
    ]

    for upper_limit, standard_amount in pension_brackets:
        if monthly_salary < upper_limit:
            return standard_amount

    return 650_000


def calculate_employee_pension(standard_remuneration: int) -> int:
    """Annual employee pension contribution.

    Employees pay half of the 18.3% total contribution rate.
    The pension remuneration ceiling is ¥650,000 per month.
    """

    pensionable_amount = min(standard_remuneration, 650_000)

    monthly_contribution = pensionable_amount * 0.183 / 2

    return round(monthly_contribution * 12)


def calculate_employee_health_insurance(
    standard_remuneration: int,
    prefecture: str,
    age: int
) -> int:
    """Annual employee health-related contributions."""

    health_rate = HEALTH_INSURANCE_RATES[prefecture]

    # FY2026 child and child-rearing support contribution.
    support_rate = 0.0023

    # Long-term care insurance applies to ages 40–64.
    care_rate = CARE_INSURANCE_RATE if 40 <= age <= 64 else 0

    total_rate = health_rate + support_rate + care_rate

    employee_monthly_contribution = (
        standard_remuneration * total_rate / 2
    )

    return round(employee_monthly_contribution * 12)

PENSION_RATE = 0.0915
EMPLOYMENT_INSURANCE_RATE = 0.005
CARE_INSURANCE_RATE = 0.0162
CHILD_SUPPORT_RATE = 0.0023


def calculate_employment_income(gross_salary: int) -> int:
    """Calculate employment income after the 2026 employment deduction."""

    if gross_salary <= 740_000:
        return 0

    if gross_salary <= 2_200_000:
        deduction = 740_000

    elif gross_salary <= 3_600_000:
        deduction = gross_salary * 0.30 + 80_000

    elif gross_salary <= 6_600_000:
        deduction = gross_salary * 0.20 + 440_000

    elif gross_salary <= 8_500_000:
        deduction = gross_salary * 0.10 + 1_100_000

    else:
        deduction = 1_950_000

    return max(0, floor(gross_salary - deduction))


def calculate_basic_deduction(employment_income: int) -> int:
    """2026 national income tax basic deduction."""

    if employment_income <= 1_320_000:
        return 1_040_000
    if employment_income <= 3_360_000:
        return 880_000
    if employment_income <= 4_890_000:
        return 680_000
    if employment_income <= 6_550_000:
        return 630_000
    if employment_income <= 23_500_000:
        return 580_000
    if employment_income <= 24_000_000:
        return 480_000
    if employment_income <= 24_500_000:
        return 320_000
    if employment_income <= 25_000_000:
        return 160_000

    return 0


def calculate_national_income_tax(taxable_income: int) -> int:
    """Calculate national income tax, including reconstruction tax."""

    taxable_income = max(0, floor(taxable_income / 1_000) * 1_000)

    brackets = [
        (1_950_000, 0.05, 0),
        (3_300_000, 0.10, 97_500),
        (6_950_000, 0.20, 427_500),
        (9_000_000, 0.23, 636_000),
        (18_000_000, 0.33, 1_536_000),
        (40_000_000, 0.40, 2_796_000),
        (float("inf"), 0.45, 4_796_000),
    ]

    for upper_limit, rate, deduction in brackets:
        if taxable_income <= upper_limit:
            base_tax = max(0, taxable_income * rate - deduction)
            reconstruction_tax = base_tax * 0.021

            return floor((base_tax + reconstruction_tax) / 100) * 100

    return 0


def calculate_salary(
    annual_gross_salary: int,
    age: int,
    prefecture: str
) -> dict:
    """Estimate annual and monthly take-home pay for a salaried employee."""

    if prefecture not in HEALTH_INSURANCE_RATES:
        raise ValueError("Unsupported prefecture.")

    if age < 18 or age > 74:
        raise ValueError("Age must be between 18 and 74.")

    monthly_salary = annual_gross_salary / 12

    health_standard_remuneration = get_standard_monthly_remuneration(
    monthly_salary
    )

    pension_standard_remuneration = (
        get_standard_monthly_pension_remuneration(monthly_salary)
    )

    health_insurance = calculate_employee_health_insurance(
        health_standard_remuneration,
        prefecture,
        age
    )

    pension = calculate_employee_pension(
        pension_standard_remuneration
    )

    employment_insurance = round(
        annual_gross_salary * EMPLOYMENT_INSURANCE_RATE
    )

    total_social_insurance = (
        health_insurance + pension + employment_insurance
    )

    # National income tax
    employment_income = calculate_employment_income(
        annual_gross_salary
    )

    basic_deduction = calculate_basic_deduction(
        employment_income
    )

    national_taxable_income = max(
        0,
        floor(
            (
                employment_income
                - basic_deduction
                - total_social_insurance
            ) / 1_000
        ) * 1_000
    )

    national_income_tax = calculate_national_income_tax(
        national_taxable_income
    )

    # Simplified resident tax estimate.
    resident_taxable_income = max(
        0,
        floor(
            (
                employment_income
                - 430_000
                - total_social_insurance
            ) / 1_000
        ) * 1_000
    )

    resident_tax = resident_taxable_income * 0.10 + 5_000

    total_deductions = (
        total_social_insurance
        + national_income_tax
        + resident_tax
    )

    annual_take_home = annual_gross_salary - total_deductions

    return {
        "currency": "JPY",
        "tax_year": 2026,
        "annual_gross_salary": annual_gross_salary,
        "monthly_gross_salary": round(monthly_salary),
        "deductions": {
            "national_income_tax": round(national_income_tax),
            "resident_tax": round(resident_tax),
            "health_insurance": round(health_insurance),
            "employees_pension": round(pension),
            "employment_insurance": round(employment_insurance),
            "total_social_insurance": round(total_social_insurance),
        },
        "total_annual_deductions": round(total_deductions),
        "annual_take_home_salary": round(annual_take_home),
        "monthly_take_home_salary": round(annual_take_home / 12),
        "estimated_monthly_savings_before_expenses": round(
            annual_take_home / 12
        ),
        "assumptions": [
            "2026 tax-year assumptions.",
            "Kyokai Kenpo health insurance rates.",
            "Approximate social insurance using annual salary divided by 12.",
            "Resident tax assumes steady-state liability, not a first year of residence.",
            "Bonuses and dependent-specific deductions are not modelled.",
        ],
    }
