from __future__ import annotations

from datetime import datetime
from enum import StrEnum
from typing import TYPE_CHECKING

from sqlalchemy import (
    DateTime,
    ForeignKey,
    String,
    Text,
    func,
)
from sqlalchemy import (
    Enum as SqlEnum,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.client import Client


class ServiceOrderStatus(StrEnum):
    OPEN = "aberta"
    IN_PROGRESS = "em_andamento"
    COMPLETED = "concluida"
    CANCELED = "cancelada"


class ServiceOrderPriority(StrEnum):
    LOW = "baixa"
    MEDIUM = "media"
    HIGH = "alta"


def enum_values(enum_class: type[StrEnum]) -> list[str]:
    return [member.value for member in enum_class]


class ServiceOrder(Base):
    __tablename__ = "service_orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(
        ForeignKey(
            "clients.id",
            ondelete="CASCADE",
        ),
        index=True,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(
        String(160),
        nullable=False,
    )
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    priority: Mapped[ServiceOrderPriority] = mapped_column(
        SqlEnum(
            ServiceOrderPriority,
            name="service_order_priority",
            values_callable=enum_values,
            validate_strings=True,
        ),
        default=ServiceOrderPriority.MEDIUM,
        server_default=ServiceOrderPriority.MEDIUM.value,
        index=True,
        nullable=False,
    )
    status: Mapped[ServiceOrderStatus] = mapped_column(
        SqlEnum(
            ServiceOrderStatus,
            name="service_order_status",
            values_callable=enum_values,
            validate_strings=True,
        ),
        default=ServiceOrderStatus.OPEN,
        server_default=ServiceOrderStatus.OPEN.value,
        index=True,
        nullable=False,
    )
    opened_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    client: Mapped[Client] = relationship(
        back_populates="service_orders",
    )
