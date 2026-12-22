from datetime import datetime

from sqlalchemy import (
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base


class RelocationPlan(Base):
    __tablename__ = "relocation_plans"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    user_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    home_currency: Mapped[str] = mapped_column(
        String(3), nullable=False
    )

    current_savings: Mapped[float] = mapped_column(
        Float, nullable=False
    )

    initial_relocation_costs_jpy: Mapped[float] = mapped_column(
        Float, nullable=False
    )

    monthly_living_expenses_jpy: Mapped[float] = mapped_column(
        Float, nullable=False
    )

    monthly_take_home_salary_jpy: Mapped[float] = mapped_column(
        Float, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
