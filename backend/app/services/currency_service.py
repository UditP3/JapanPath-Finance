import httpx

FRANKFURTER_API_URL = "https://api.frankfurter.dev/v2"

SUPPORTED_HOME_CURRENCIES = {
    "INR",
    "CNY",
    "USD",
    "IDR",
    "EUR",
}

DESTINATION_CURRENCY = "JPY"


async def get_exchange_rate(
    base_currency: str,
    target_currency: str = DESTINATION_CURRENCY,
) -> dict:
    """
    Fetch the latest available exchange rate
    between two currencies using Frankfurter.
    """

    base_currency = base_currency.upper()
    target_currency = target_currency.upper()

    if base_currency == target_currency:
        return {
            "base_currency": base_currency,
            "target_currency": target_currency,
            "exchange_rate": 1.0,
            "rate_date": None,
            "provider": "Frankfurter",
        }

    url = (
        f"{FRANKFURTER_API_URL}/rate/"
        f"{base_currency}/{target_currency}"
    )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()

        return {
            "base_currency": data["base"],
            "target_currency": data["quote"],
            "exchange_rate": data["rate"],
            "rate_date": data["date"],
            "provider": "Frankfurter",
        }

    except httpx.HTTPStatusError as exc:
        if exc.response.status_code == 404:
            raise ValueError("Exchange rate not available for this currency pair.")

        raise RuntimeError("Exchange rate provider returned an error.")

    except (httpx.RequestError, KeyError, ValueError) as exc:
        if isinstance(exc, ValueError):
            raise

        raise RuntimeError("Unable to retrieve exchange rate.") from exc
