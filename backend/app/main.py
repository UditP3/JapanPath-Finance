from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.routers.cost_of_living import router as cost_of_living_router
from app.database.connection import engine
from app.routers import auth
from app.routers import salary
from app.routers import currency
from app.routers import relocation
from app.routers import relocation_plans
from app.routers.scenarios import router as scenarios_router
from app.routers.expenses import router as expenses_router

app = FastAPI(
    title=settings.app_name,
    description="Financial planning platform for Japan relocation.",
    version=settings.app_version
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(auth.router)
app.include_router(salary.router)
app.include_router(cost_of_living_router)
app.include_router(auth.router)
app.include_router(salary.router)
app.include_router(currency.router)
app.include_router(relocation.router)
app.include_router(relocation_plans.router)
app.include_router(cost_of_living_router)
app.include_router(scenarios_router)
app.include_router(expenses_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to JapanPath Finance!",
        "status": "API is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": settings.app_name
    }


@app.get("/health/database")
def database_health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "PostgreSQL connection successful"
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )
