from datetime import datetime
from typing import Annotated, Self

from pydantic import (
    BaseModel,
    BeforeValidator,
    ConfigDict,
    EmailStr,
    Field,
    model_validator,
)


def normalize_email(value: object) -> object:
    if isinstance(value, str):
        return value.strip().lower()

    return value


NormalizedEmail = Annotated[
    EmailStr,
    BeforeValidator(normalize_email),
]


class ClientSchema(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )


class ClientBase(ClientSchema):
    name: str = Field(
        min_length=2,
        max_length=120,
    )
    email: NormalizedEmail
    phone: str = Field(
        min_length=8,
        max_length=30,
    )


class ClientCreate(ClientBase):
    pass


class ClientUpdate(ClientSchema):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=120,
    )
    email: NormalizedEmail | None = None
    phone: str | None = Field(
        default=None,
        min_length=8,
        max_length=30,
    )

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


class ClientRead(ClientBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
