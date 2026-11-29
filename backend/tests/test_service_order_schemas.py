from datetime import UTC, datetime
from types import SimpleNamespace

import pytest
from pydantic import ValidationError

from app.models import (
    ServiceOrderPriority,
    ServiceOrderStatus,
)
from app.schemas import (
    ServiceOrderCreate,
    ServiceOrderRead,
    ServiceOrderStatusUpdate,
    ServiceOrderUpdate,
)


def test_create_normalizes_fields_and_uses_default_priority() -> None:
    service_order = ServiceOrderCreate(
        client_id=1,
        title="  Troca de componente  ",
        description="  Componente danificado.  ",
    )

    assert service_order.client_id == 1
    assert service_order.title == "Troca de componente"
    assert service_order.description == "Componente danificado."
    assert service_order.priority is ServiceOrderPriority.MEDIUM


def test_create_rejects_invalid_client_id() -> None:
    with pytest.raises(ValidationError):
        ServiceOrderCreate(
            client_id=0,
            title="Troca de componente",
            description="Componente danificado.",
        )


def test_create_rejects_status_field() -> None:
    with pytest.raises(ValidationError):
        ServiceOrderCreate(
            client_id=1,
            title="Troca de componente",
            description="Componente danificado.",
            status="concluida",
        )


def test_update_requires_at_least_one_field() -> None:
    with pytest.raises(
        ValidationError,
        match="Pelo menos um campo deve ser informado",
    ):
        ServiceOrderUpdate()


def test_update_rejects_null_field() -> None:
    with pytest.raises(
        ValidationError,
        match="Os campos informados não podem ser nulos",
    ):
        ServiceOrderUpdate(title=None)


def test_status_update_accepts_known_status() -> None:
    update = ServiceOrderStatusUpdate(
        status="concluida",
    )

    assert update.status is ServiceOrderStatus.COMPLETED


def test_status_update_rejects_unknown_status() -> None:
    with pytest.raises(ValidationError):
        ServiceOrderStatusUpdate(
            status="aguardando",
        )


def test_read_accepts_model_attributes() -> None:
    opened_at = datetime(
        2026,
        1,
        1,
        tzinfo=UTC,
    )

    database_order = SimpleNamespace(
        id=1,
        client_id=2,
        title="Troca de componente",
        description="Componente danificado.",
        priority=ServiceOrderPriority.HIGH,
        status=ServiceOrderStatus.OPEN,
        opened_at=opened_at,
        completed_at=None,
    )

    service_order = ServiceOrderRead.model_validate(
        database_order,
    )

    assert service_order.id == 1
    assert service_order.client_id == 2
    assert service_order.priority is ServiceOrderPriority.HIGH
    assert service_order.status is ServiceOrderStatus.OPEN
    assert service_order.opened_at == opened_at
    assert service_order.completed_at is None
