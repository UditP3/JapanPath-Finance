COST_OF_LIVING_DATA = {
    "Tokyo": {
        "city": "Tokyo",
        "area": "Tokyo 23 wards",
        "monthly_expenses": {
            "rent": 79592,
            "food": 44659,
            "utilities": 13333,
            "transport_communication": 19190,
            "miscellaneous": 0,
        },
        "rent_data_year": 2023,
        "living_expense_data_year": 2025,
    },
    "Osaka": {
        "city": "Osaka",
        "area": "Osaka City",
        "monthly_expenses": {
            "rent": 55327,
            "food": 44659,
            "utilities": 13333,
            "transport_communication": 19190,
            "miscellaneous": 0,
        },
        "rent_data_year": 2023,
        "living_expense_data_year": 2025,
    },
    "Fukuoka": {
        "city": "Fukuoka",
        "area": "Fukuoka City",
        "monthly_expenses": {
            "rent": 50138,
            "food": 44659,
            "utilities": 13333,
            "transport_communication": 19190,
            "miscellaneous": 0,
        },
        "rent_data_year": 2023,
        "living_expense_data_year": 2025,
    },
}


def get_city_costs():
    return list(COST_OF_LIVING_DATA.values())
