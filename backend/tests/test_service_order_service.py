from datetime import UTC, datetime
from unittest.mock import MagicMock

import pytest

from app.models import (
    Client,
    ServiceOrder,
    ServiceOrderPriority,
    ServiceOrderStatus,
)
from app.repositories import (
    ClientRepository,
    ServiceOrderRepository,
)
from app.schemas import (
    ServiceOrderCreate,
    ServiceOrderStatusUpdate,
    ServiceOrderUpdate,
)
from app.services import (
    ClientNotFoundError,
    InvalidServiceOrderStatusTransitionError,
    ServiceOrderNotFoundError,
    ServiceOrderService,
)


@pytest.fixture
def repository() -> MagicMock:
    return MagicMock(
        spec=ServiceOrderRepository,
    )


@pytest.fixture
def client_repository() -> MagicMock:
    return MagicMock(
        spec=ClientRepository,
    )


@pytest.fixture
def client() -> Client:
    return Client(
        id=1,
        name="Maria Silva",
        email="maria@example.com",
        phone="35999999999",
    )


@pytest.fixture
def service_order(
    client: Client,
) -> ServiceOrder:
    return ServiceOrder(
        id=10,
        client_id=client.id,
        title="Troca de componente",
        description="Componente danificado.",
        priority=ServiceOrderPriority.MEDIUM,
        status=ServiceOrderStatus.OPEN,
        opened_at=datetime(
            2026,
            1,
            1,
            tzinfo=UTC,
        ),
        completed_at=None,
    )


def test_create_service_order(
    repository: MagicMock,
    client_repository: MagicMock,
    client: Client,
    service_order: ServiceOrder,
) -> None:
    client_repository.get.return_value = client
    repository.create.return_value = service_order

    service = ServiceOrderService(
        repository,
        client_repository,
    )
    data = ServiceOrderCreate(
        client_id=client.id,
        title="Troca de componente",
        description="Componente danificado.",
    )

    result = service.create(data)

    assert result is service_order
    client_repository.get.assert_called_once_with(
        client.id,
    )
    repository.create.assert_called_once_with(data)


def test_create_rejects_missing_client(
    repository: MagicMock,
    client_repository: MagicMock,
) -> None:
    client_repository.get.return_value = None

    service = ServiceOrderService(
        repository,
        client_repository,
    )
    data = ServiceOrderCreate(
        client_id=999,
        title="Troca de componente",
        description="Componente danificado.",
    )

    with pytest.raises(
        ClientNotFoundError,
        match="Cliente 999 não encontrado",
    ):
        service.create(data)

    repository.create.assert_not_called()


def test_get_rejects_missing_service_order(
    repository: MagicMock,
    client_repository: MagicMock,
) -> None:
    repository.get.return_value = None

    service = ServiceOrderService(
        repository,
        client_repository,
    )

    with pytest.raises(
        ServiceOrderNotFoundError,
        match="Ordem de serviço 999 não encontrada",
    ):
        service.get(999)


def test_list_service_orders(
    repository: MagicMock,
    client_repository: MagicMock,
    service_order: ServiceOrder,
) -> None:
    repository.get_all.return_value = [service_order]

    service = ServiceOrderService(
        repository,
        client_repository,
    )

    result = service.list_service_orders(
        skip=0,
        limit=20,
        client_id=1,
        status=ServiceOrderStatus.OPEN,
        priority=ServiceOrderPriority.MEDIUM,
    )

    assert result == [service_order]
    repository.get_all.assert_called_once_with(
        skip=0,
        limit=20,
        client_id=1,
        status=ServiceOrderStatus.OPEN,
        priority=ServiceOrderPriority.MEDIUM,
    )


def test_update_service_order(
    repository: MagicMock,
    client_repository: MagicMock,
    service_order: ServiceOrder,
) -> None:
    repository.get.return_value = service_order
    repository.update.return_value = service_order

    service = ServiceOrderService(
        repository,
        client_repository,
    )
    changes = ServiceOrderUpdate(
        title="Componente substituído",
        priority=ServiceOrderPriority.HIGH,
    )

    result = service.update(
        service_order.id,
        changes,
    )

    assert result is service_order
    repository.update.assert_called_once_with(
        service_order,
        changes,
    )


def test_start_open_service_order(
    repository: MagicMock,
    client_repository: MagicMock,
    service_order: ServiceOrder,
) -> None:
    repository.get.return_value = service_order
    repository.save.side_effect = lambda current_order: current_order

    service = ServiceOrderService(
        repository,
        client_repository,
    )

    result = service.change_status(
        service_order.id,
        ServiceOrderStatusUpdate(
            status=ServiceOrderStatus.IN_PROGRESS,
        ),
    )

    assert result.status is ServiceOrderStatus.IN_PROGRESS
    assert result.completed_at is None
    repository.save.assert_called_once_with(
        service_order,
    )


def test_complete_in_progress_service_order(
    repository: MagicMock,
    client_repository: MagicMock,
    service_order: ServiceOrder,
) -> None:
    completed_at = datetime(
        2026,
        1,
        2,
        10,
        30,
        tzinfo=UTC,
    )
    service_order.status = ServiceOrderStatus.IN_PROGRESS
    repository.get.return_value = service_order
    repository.save.side_effect = lambda current_order: current_order

    service = ServiceOrderService(
        repository,
        client_repository,
        now_provider=lambda: completed_at,
    )

    result = service.change_status(
        service_order.id,
        ServiceOrderStatusUpdate(
            status=ServiceOrderStatus.COMPLETED,
        ),
    )

    assert result.status is ServiceOrderStatus.COMPLETED
    assert result.completed_at == completed_at


def test_cancel_open_service_order(
    repository: MagicMock,
    client_repository: MagicMock,
    service_order: ServiceOrder,
) -> None:
    repository.get.return_value = service_order
    repository.save.side_effect = lambda current_order: current_order

    service = ServiceOrderService(
        repository,
        client_repository,
    )

    result = service.change_status(
        service_order.id,
        ServiceOrderStatusUpdate(
            status=ServiceOrderStatus.CANCELED,
        ),
    )

    assert result.status is ServiceOrderStatus.CANCELED
    assert result.completed_at is None


def test_rejects_invalid_status_transition(
    repository: MagicMock,
    client_repository: MagicMock,
    service_order: ServiceOrder,
) -> None:
    repository.get.return_value = service_order

    service = ServiceOrderService(
        repository,
        client_repository,
    )

    with pytest.raises(
        InvalidServiceOrderStatusTransitionError,
        match=("Transição de status de 'aberta' para 'concluida' não permitida"),
    ):
        service.change_status(
            service_order.id,
            ServiceOrderStatusUpdate(
                status=ServiceOrderStatus.COMPLETED,
            ),
        )

    repository.save.assert_not_called()


def test_delete_service_order(
    repository: MagicMock,
    client_repository: MagicMock,
    service_order: ServiceOrder,
) -> None:
    repository.get.return_value = service_order

    service = ServiceOrderService(
        repository,
        client_repository,
    )

    service.delete(service_order.id)

    repository.delete.assert_called_once_with(
        service_order,
    )
