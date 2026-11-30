from datetime import datetime
from typing import Self

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)

from app.models import (
    ServiceOrderPriority,
    ServiceOrderStatus,
)


class ServiceOrderSchema(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )


class ServiceOrderBase(ServiceOrderSchema):
    title: str = Field(
        min_length=3,
        max_length=160,
    )
    description: str = Field(
        min_length=5,
        max_length=2000,
    )
    priority: ServiceOrderPriority = ServiceOrderPriority.MEDIUM


class ServiceOrderCreate(ServiceOrderBase):
    client_id: int = Field(gt=0)


class ServiceOrderUpdate(ServiceOrderSchema):
    title: str | None = Field(
        default=None,
        min_length=3,
        max_length=160,
    )
    description: str | None = Field(
        default=None,
        min_length=5,
        max_length=2000,
    )
    priority: ServiceOrderPriority | None = None

    @model_validator(mode="after")
    def validate_changes(self) -> Self:
        changes = self.model_dump(exclude_unset=True)

        if not changes:
            raise ValueError(
                "Pelo menos um campo deve ser informado.",
            )

        if any(value is None for value in changes.values()):
            raise ValueError(
                "Os campos informados não podem ser nulos.",
            )

        return self


class ServiceOrderStatusUpdate(ServiceOrderSchema):
    status: ServiceOrderStatus


class ServiceOrderRead(ServiceOrderBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    client_id: int
    status: ServiceOrderStatus
    opened_at: datetime
    completed_at: datetime | None
