from datetime import UTC, datetime
from unittest.mock import MagicMock

import pytest

from app.models import Client
from app.repositories import ClientRepository
from app.schemas import ClientCreate, ClientUpdate
from app.services import (
    ClientEmailAlreadyExistsError,
    ClientHasActiveOrdersError,
    ClientNotFoundError,
    ClientService,
)


@pytest.fixture
def repository() -> MagicMock:
    return MagicMock(spec=ClientRepository)


@pytest.fixture
def client() -> Client:
    return Client(
        id=1,
        name="Maria Silva",
        email="maria@example.com",
        phone="35999999999",
        created_at=datetime(
            2026,
            1,
            1,
            tzinfo=UTC,
        ),
    )


def test_create_client(
    repository: MagicMock,
    client: Client,
) -> None:
    repository.get_by_email.return_value = None
    repository.create.return_value = client

    service = ClientService(repository)
    data = ClientCreate(
        name="Maria Silva",
        email="maria@example.com",
        phone="35999999999",
    )

    result = service.create(data)

    assert result is client
    repository.get_by_email.assert_called_once_with(
        "maria@example.com",
    )
    repository.create.assert_called_once_with(data)


def test_create_rejects_duplicated_email(
    repository: MagicMock,
    client: Client,
) -> None:
    repository.get_by_email.return_value = client

    service = ClientService(repository)
    data = ClientCreate(
        name="Maria Silva",
        email="maria@example.com",
        phone="35999999999",
    )

    with pytest.raises(
        ClientEmailAlreadyExistsError,
        match="Já existe um cliente",
    ):
        service.create(data)

    repository.create.assert_not_called()


def test_get_rejects_missing_client(
    repository: MagicMock,
) -> None:
    repository.get.return_value = None

    service = ClientService(repository)

    with pytest.raises(
        ClientNotFoundError,
        match="Cliente 10 não encontrado",
    ):
        service.get(10)


def test_list_clients(
    repository: MagicMock,
    client: Client,
) -> None:
    repository.get_all.return_value = [client]

    service = ClientService(repository)

    result = service.list_clients(
        skip=0,
        limit=20,
    )

    assert result == [client]
    repository.get_all.assert_called_once_with(
        skip=0,
        limit=20,
    )


def test_update_client(
    repository: MagicMock,
    client: Client,
) -> None:
    repository.get.return_value = client
    repository.update.return_value = client

    service = ClientService(repository)
    changes = ClientUpdate(name="Maria Souza")

    result = service.update(
        client.id,
        changes,
    )

    assert result is client
    repository.update.assert_called_once_with(
        client,
        changes,
    )


def test_update_rejects_email_from_other_client(
    repository: MagicMock,
    client: Client,
) -> None:
    other_client = Client(
        id=2,
        name="Ana Souza",
        email="ana@example.com",
        phone="35988888888",
    )

    repository.get.return_value = client
    repository.get_by_email.return_value = other_client

    service = ClientService(repository)
    changes = ClientUpdate(
        email="ana@example.com",
    )

    with pytest.raises(
        ClientEmailAlreadyExistsError,
        match="Já existe um cliente",
    ):
        service.update(
            client.id,
            changes,
        )

    repository.update.assert_not_called()


def test_delete_rejects_active_orders(
    repository: MagicMock,
    client: Client,
) -> None:
    repository.get.return_value = client
    repository.has_active_service_orders.return_value = True

    service = ClientService(repository)

    with pytest.raises(
        ClientHasActiveOrdersError,
        match="ordens de serviço ativas",
    ):
        service.delete(client.id)

    repository.delete.assert_not_called()


def test_delete_client(
    repository: MagicMock,
    client: Client,
) -> None:
    repository.get.return_value = client
    repository.has_active_service_orders.return_value = False

    service = ClientService(repository)

    service.delete(client.id)

    repository.delete.assert_called_once_with(client)
