from datetime import UTC, datetime
from types import SimpleNamespace

import pytest
from pydantic import ValidationError

from app.schemas import (
    ClientCreate,
    ClientRead,
    ClientUpdate,
)


def test_client_create_normalizes_fields() -> None:
    client = ClientCreate(
        name="  Maria Silva  ",
        email="  MARIA@EXAMPLE.COM  ",
        phone="  35999999999  ",
    )

    assert client.name == "Maria Silva"
    assert client.email == "maria@example.com"
    assert client.phone == "35999999999"


def test_client_create_rejects_invalid_email() -> None:
    with pytest.raises(ValidationError):
        ClientCreate(
            name="Maria Silva",
            email="email-invalido",
            phone="35999999999",
        )


def test_client_update_requires_at_least_one_field() -> None:
    with pytest.raises(
        ValidationError,
        match="Pelo menos um campo deve ser informado",
    ):
        ClientUpdate()


def test_client_update_rejects_null_field() -> None:
    with pytest.raises(
        ValidationError,
        match="Os campos informados não podem ser nulos",
    ):
        ClientUpdate(name=None)


def test_client_read_accepts_model_attributes() -> None:
    created_at = datetime(
        2026,
        1,
        1,
        tzinfo=UTC,
    )
    database_client = SimpleNamespace(
        id=1,
        name="Maria Silva",
        email="maria@example.com",
        phone="35999999999",
        created_at=created_at,
    )

    client = ClientRead.model_validate(database_client)

    assert client.id == 1
    assert client.name == "Maria Silva"
    assert client.email == "maria@example.com"
    assert client.created_at == created_at
