from fastapi import APIRouter

from app.services.cost_of_living import get_city_costs
from app.schemas.cost_of_living import CityCostResponse

router = APIRouter(
    prefix="/cost-of-living",
    tags=["Cost of Living"],
)


@router.get("/cities", response_model=list[CityCostResponse])
def get_cities():
    return get_city_costs()
